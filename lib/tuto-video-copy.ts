import type { Locale } from './i18n';
import type { SlideLayoutType } from './linkedin-slides';
import type { TutoSlideTransitionType, TutoVideoSyncMode } from './tuto-video';

export interface TutoVideoCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  backToStudio: string;
  readBestPracticesCta: string;
  toolbar: {
    projectLabel: string;
    newProjectBtn: string;
    duplicateProjectBtn: string;
    deleteProjectBtn: string;
    importLinkedInBtn: string;
    jsonBackupBtn: string;
    playPresentationBtn: string;
    fullscreenBtn: string;
    exportYoutubeBtn: string;
    aspectLabel: string;
    aspectYoutube: string;
    aspectShorts: string;
    resolutionLabel: string;
    savedLocally: string;
    defaultProjectTitle: string;
  };
  storage: {
    heading: string;
    blobsLabel: string;
    mediaUsedLabel: string;
    quotaUsedLabel: string;
    purgeBtn: string;
    purgingBtn: string;
    purgeResultPrefix: string;
    purgeNothing: string;
  };
  tabs: {
    sceneMedia: string;
    projectTheme: string;
    audioChapters: string;
  };
  stage: {
    previewHeading: string;
    downloadPngBtn: string;
    downloadingPngBtn: string;
    pngReadyPrefix: string;
    pngError: string;
    videoAttachedLabel: string;
    voiceoverAttachedLabel: string;
    bgAudioActiveLabel: string;
  };
  timeline: {
    heading: string;
    totalDurationLabel: string;
    slidesCountLabel: string;
    addSlideBtn: string;
    duplicateSlideAria: string;
    moveLeftAria: string;
    moveRightAria: string;
    deleteSlideAria: string;
    slidePrefix: string;
    videoBadge: string;
    imageBadge: string;
    qrBadge: string;
    voiceoverBadge: string;
  };
  sceneEditor: {
    slideCounterPrefix: string;
    addSlideBtn: string;
    moveUpAria: string;
    moveDownAria: string;
    duplicateSlideAria: string;
    deleteSlideAria: string;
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
    chapterTitleLabel: string;
    chapterTitlePlaceholder: string;
    speakerNotesLabel: string;
    speakerNotesPlaceholder: string;
    timingHeading: string;
    durationLabel: string;
    durationAutoHint: string;
    transitionLabel: string;
    transitionDurationLabel: string;
  };
  mediaPicker: {
    heading: string;
    modeNone: string;
    modeImage: string;
    modeQr: string;
    modeVideo: string;
    imageDropzoneTitle: string;
    imageDropzoneHint: string;
    chooseImageBtn: string;
    compressingImage: string;
    imageReadyLabel: string;
    presetsHeading: string;
    fitLabel: string;
    fitContain: string;
    fitCover: string;
    altLabel: string;
    altPlaceholder: string;
    captionLabel: string;
    captionPlaceholder: string;
    removeMediaBtn: string;
    corsWarning: string;
    invalidImageError: string;
    qrUrlLabel: string;
    qrUrlPlaceholder: string;
    qrLabelField: string;
    qrLabelPlaceholder: string;
    qrInvalidHint: string;
    videoDropzoneTitle: string;
    videoDropzoneHint: string;
    chooseVideoBtn: string;
    replaceVideoBtn: string;
    importingVideo: string;
    unsupportedVideoError: string;
    videoImportFailed: string;
    videoSourceLabel: string;
    trimInLabel: string;
    trimOutLabel: string;
    trimmedDurationLabel: string;
    syncModeLabel: string;
    syncModeDescriptions: Record<TutoVideoSyncMode, string>;
    muteVideoBtn: string;
    unmuteVideoBtn: string;
    videoVolumeLabel: string;
    loopVideoLabel: string;
  };
  voiceover: {
    heading: string;
    subtitle: string;
    chooseBtn: string;
    replaceBtn: string;
    recordBtn: string;
    retakeBtn: string;
    stopRecordBtn: string;
    cancelRecordBtn: string;
    recordingLabel: string;
    savingRecordLabel: string;
    previewPlayBtn: string;
    previewStopBtn: string;
    removeBtn: string;
    loadingLabel: string;
    unsupportedError: string;
    micUnsupportedError: string;
    micDeniedError: string;
    micEmptyError: string;
    emptyHint: string;
    volumeLabel: string;
  };
  projectPanel: {
    titleLabel: string;
    titlePlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    tagsLabel: string;
    tagsHint: string;
    themeLabel: string;
    authorNameLabel: string;
    authorHandleLabel: string;
    authorRoleLabel: string;
    showSlideNumbersLabel: string;
    defaultDurationLabel: string;
    defaultTransitionLabel: string;
    applyDefaultsBtn: string;
    appliedDefaultsNote: string;
  };
  audioChapters: {
    bgAudioHeading: string;
    bgAudioSubtitle: string;
    chooseBgBtn: string;
    replaceBgBtn: string;
    removeBgBtn: string;
    loadingBg: string;
    unsupportedAudioError: string;
    noBgHint: string;
    bgVolumeLabel: string;
    bgDuckedLabel: string;
    bgFadeOutLabel: string;
    bgLoopLabel: string;
    chaptersHeading: string;
    chaptersSubtitle: string;
    copyKitBtn: string;
    copiedLabel: string;
    exportSprintNote: string;
  };
  modals: {
    closeBtn: string;
    importDeckTitle: string;
    importDeckSubtitle: string;
    importDeckEmpty: string;
    importDeckLoading: string;
    importDeckUseBtn: string;
    importDeckSlidesUnit: string;
    jsonTitle: string;
    jsonSubtitle: string;
    downloadJsonBtn: string;
    uploadJsonLabel: string;
    uploadJsonHint: string;
    importSuccess: string;
  };
  player: {
    windowTitle: string;
    fullscreenTitle: string;
    playBtn: string;
    pauseBtn: string;
    restartBtn: string;
    prevSlideAria: string;
    nextSlideAria: string;
    loopOnLabel: string;
    loopOffLabel: string;
    muteAllBtn: string;
    unmuteAllBtn: string;
    hideHudBtn: string;
    showHudBtn: string;
    enterFullscreenBtn: string;
    exitFullscreenBtn: string;
    closeBtn: string;
    notesBtn: string;
    noNotesHint: string;
    scrubAria: string;
    preloadHint: string;
    keyboardHint: string;
  };
  exportPanel: {
    heading: string;
    subtitle: string;
    exportMp4Btn: string;
    exportingBtn: string;
    cancelBtn: string;
    downloadMp4AgainBtn: string;
    downloadThumbnailBtn: string;
    generatingThumbnailBtn: string;
    advancedSettingsLabel: string;
    presetLabel: string;
    presetUltrafast: string;
    presetSuperfast: string;
    presetVeryfast: string;
    crfLabel: string;
    crfHigh: string;
    crfBalanced: string;
    crfCompact: string;
    audioBitrateLabel: string;
    transitionsToggleLabel: string;
    faststartToggleLabel: string;
    phaseRasterizing: string;
    phaseLoadingCore: string;
    phaseWritingInputs: string;
    phaseEncoding: string;
    phaseFinalizing: string;
    cancelledMsg: string;
    failedError: string;
    readyHeading: string;
    thumbnailHeading: string;
    kitHeading: string;
    kitSubtitle: string;
    titleLabel: string;
    descriptionLabel: string;
    chaptersLabel: string;
    tagsLabel: string;
    noDescriptionHint: string;
    noTagsHint: string;
    copyBtn: string;
    copyAllKitBtn: string;
    copiedLabel: string;
    captionsHeading: string;
    captionsSubtitle: string;
    captionsFallbackToggle: string;
    captionsCueUnit: string;
    captionsEmptyHint: string;
    downloadSrtBtn: string;
    downloadVttBtn: string;
    copySrtBtn: string;
    captionsPreviewLabel: string;
  };
  layoutNames: Record<SlideLayoutType, string>;
  syncModeNames: Record<TutoVideoSyncMode, string>;
  transitionNames: Record<TutoSlideTransitionType, string>;
}

export const TUTO_VIDEO_COPY: Record<Locale, TutoVideoCopy> = {
  en: {
    eyebrow: 'AI Studio · Hybrid Slides & Video Workbench',
    title: 'TutoVideo Builder',
    subtitle:
      'Author structured tutorial slides, embed trimmed screen recordings or 10s AI clips inside any slide, add per-slide voiceover + background music, and preview with gapless hybrid playback—100% locally in your browser.',
    backToStudio: 'Back to AI Studio',
    readBestPracticesCta: 'Hybrid Tutorial Guide',
    toolbar: {
      projectLabel: 'Saved projects',
      newProjectBtn: 'New project',
      duplicateProjectBtn: 'Duplicate',
      deleteProjectBtn: 'Delete',
      importLinkedInBtn: 'Import LinkedIn Deck',
      jsonBackupBtn: 'JSON Backup',
      playPresentationBtn: 'Play Hybrid Preview',
      fullscreenBtn: 'Fullscreen',
      exportYoutubeBtn: 'Export MP4',
      aspectLabel: 'Aspect ratio',
      aspectYoutube: '16:9 YouTube',
      aspectShorts: '9:16 Shorts',
      resolutionLabel: 'Target quality',
      savedLocally: 'Saved in IndexedDB',
      defaultProjectTitle: 'Untitled Tutorial Video',
    },
    storage: {
      heading: 'Local Browser Media Store',
      blobsLabel: 'Media blobs',
      mediaUsedLabel: 'Media size',
      quotaUsedLabel: 'Origin quota',
      purgeBtn: 'Purge Unused Blobs',
      purgingBtn: 'Purging...',
      purgeResultPrefix: 'Freed',
      purgeNothing: 'No orphaned blobs found.',
    },
    tabs: {
      sceneMedia: 'Scene & Media',
      projectTheme: 'Project & Theme',
      audioChapters: 'Audio & Chapters',
    },
    stage: {
      previewHeading: 'Live Slide + Video Stage',
      downloadPngBtn: 'Download Slide PNG',
      downloadingPngBtn: 'Rendering PNG...',
      pngReadyPrefix: 'Downloaded PNG for slide',
      pngError: 'Could not render slide PNG.',
      videoAttachedLabel: 'Video layer',
      voiceoverAttachedLabel: 'Voiceover',
      bgAudioActiveLabel: 'BG Audio',
    },
    timeline: {
      heading: 'Scene Sequence & Chapters',
      totalDurationLabel: 'Total',
      slidesCountLabel: 'scenes',
      addSlideBtn: 'Add Scene',
      duplicateSlideAria: 'Duplicate scene',
      moveLeftAria: 'Move scene earlier',
      moveRightAria: 'Move scene later',
      deleteSlideAria: 'Delete scene',
      slidePrefix: 'Scene',
      videoBadge: 'Video',
      imageBadge: 'Image',
      qrBadge: 'QR',
      voiceoverBadge: 'VO',
    },
    sceneEditor: {
      slideCounterPrefix: 'Scene',
      addSlideBtn: 'Add Scene',
      moveUpAria: 'Move scene up',
      moveDownAria: 'Move scene down',
      duplicateSlideAria: 'Duplicate scene',
      deleteSlideAria: 'Delete scene',
      layoutLabel: 'Slide layout',
      eyebrowLabel: 'Eyebrow / Section',
      headlineLabel: 'Headline',
      bodyLabel: 'Supporting text',
      itemsLabel: 'Bullet / step items (one per line)',
      itemsHint: 'Up to 4 items render cleanly on the slide.',
      metricValueLabel: 'Key metric value',
      metricLabelField: 'Metric description',
      leftTitleLabel: 'Left column heading',
      leftItemsLabel: 'Left column items (one per line)',
      rightTitleLabel: 'Right column heading',
      rightItemsLabel: 'Right column items (one per line)',
      codeSnippetLabel: 'Code snippet',
      codeCaptionLabel: 'Code caption',
      ctaLabelField: 'Call-to-action label',
      chapterTitleLabel: 'YouTube chapter label (optional)',
      chapterTitlePlaceholder: 'Defaults to slide headline',
      speakerNotesLabel: 'Speaker notes (presenter only)',
      speakerNotesPlaceholder: 'Talking points or script cue for this slide...',
      timingHeading: 'Scene Timing & Transition',
      durationLabel: 'Slide duration (sec)',
      durationAutoHint: 'Duration synced automatically to trimmed video length (Match Video mode).',
      transitionLabel: 'Transition to next slide',
      transitionDurationLabel: 'Transition duration (sec)',
    },
    mediaPicker: {
      heading: 'Slide Visual & Video Layer',
      modeNone: 'None',
      modeImage: 'Image',
      modeQr: 'QR Code',
      modeVideo: 'Video',
      imageDropzoneTitle: 'Drop or paste an image',
      imageDropzoneHint: 'PNG, JPG, WebP, or SVG compressed locally.',
      chooseImageBtn: 'Choose image',
      compressingImage: 'Compressing image...',
      imageReadyLabel: 'Image ready',
      presetsHeading: 'Built-in studio visuals',
      fitLabel: 'Framing',
      fitContain: 'Contain',
      fitCover: 'Cover',
      altLabel: 'Alt text',
      altPlaceholder: 'Describe the visual',
      captionLabel: 'Caption (optional)',
      captionPlaceholder: 'Short caption under image',
      removeMediaBtn: 'Clear media',
      corsWarning: 'External http(s) URLs cannot be embedded directly on canvas. Upload or paste an image instead.',
      invalidImageError: 'Unsupported or unreadable image file.',
      qrUrlLabel: 'Destination URL',
      qrUrlPlaceholder: 'https://...',
      qrLabelField: 'QR label (optional)',
      qrLabelPlaceholder: 'Scan to open repo',
      qrInvalidHint: 'Enter a valid http(s):// URL.',
      videoDropzoneTitle: 'Drop .mp4, .webm, or .mov clip here',
      videoDropzoneHint: 'Stored locally as a Blob in IndexedDB (never Base64 or uploaded).',
      chooseVideoBtn: 'Choose video clip',
      replaceVideoBtn: 'Replace video',
      importingVideo: 'Probing video metadata & thumbnail...',
      unsupportedVideoError: 'Unsupported video format. Choose .mp4, .webm, or .mov.',
      videoImportFailed: 'Could not decode this video file in your browser.',
      videoSourceLabel: 'Attached clip',
      trimInLabel: 'Trim In',
      trimOutLabel: 'Trim Out',
      trimmedDurationLabel: 'Trimmed',
      syncModeLabel: 'Video-to-slide sync mode',
      syncModeDescriptions: {
        'match-video': 'Slide duration automatically matches the trimmed video length.',
        'clip-to-slide': 'Slide duration stays fixed; video plays trimmed clip (or loops if enabled).',
        'background-loop': 'Full-bleed looping background video under a dark/light readability scrim.',
      },
      muteVideoBtn: 'Mute clip',
      unmuteVideoBtn: 'Unmute clip',
      videoVolumeLabel: 'Clip volume',
      loopVideoLabel: 'Loop clip during slide',
    },
    voiceover: {
      heading: 'Per-Slide Voiceover',
      subtitle: 'Record directly from your microphone (.webm/.ogg) or upload narration audio (.mp3, .wav, .m4a, .ogg, .webm).',
      chooseBtn: 'Upload audio',
      replaceBtn: 'Replace file',
      recordBtn: 'Record mic',
      retakeBtn: 'Retake mic',
      stopRecordBtn: 'Stop & save',
      cancelRecordBtn: 'Cancel',
      recordingLabel: 'Recording live',
      savingRecordLabel: 'Saving take...',
      previewPlayBtn: 'Play take',
      previewStopBtn: 'Stop preview',
      removeBtn: 'Remove',
      loadingLabel: 'Loading audio...',
      unsupportedError: 'Unsupported audio file. Use .mp3, .wav, .m4a, .ogg, or .webm.',
      micUnsupportedError: 'Microphone recording (MediaRecorder) is unavailable in this browser context.',
      micDeniedError: 'Microphone access was denied or no input device was found.',
      micEmptyError: 'Recording was empty. Check your microphone input and try again.',
      emptyHint: 'No voiceover attached to this scene yet.',
      volumeLabel: 'Voiceover volume',
    },
    projectPanel: {
      titleLabel: 'Tutorial / YouTube title',
      titlePlaceholder: 'e.g. Build a Local-First AI Studio Pipeline',
      descriptionLabel: 'YouTube description',
      descriptionPlaceholder: 'Summary, links, and context for viewers...',
      tagsLabel: 'Tags (comma-separated)',
      tagsHint: 'Up to 15 tags; #Shorts is auto-added for 9:16 exports.',
      themeLabel: 'Slide theme',
      authorNameLabel: 'Author name',
      authorHandleLabel: 'Author handle',
      authorRoleLabel: 'Author role / footer',
      showSlideNumbersLabel: 'Show slide numbers (01 / 04)',
      defaultDurationLabel: 'Default slide duration (sec)',
      defaultTransitionLabel: 'Default transition',
      applyDefaultsBtn: 'Apply timing defaults to all slides',
      appliedDefaultsNote: 'Applied default duration & transition to all slides.',
    },
    audioChapters: {
      bgAudioHeading: 'Continuous Background Music',
      bgAudioSubtitle: 'Optional bed track (.mp3, .wav, .m4a, .ogg) with automatic ducking during voiceover or unmuted video clips.',
      chooseBgBtn: 'Upload music track',
      replaceBgBtn: 'Replace track',
      removeBgBtn: 'Remove track',
      loadingBg: 'Reading audio metadata...',
      unsupportedAudioError: 'Unsupported audio file. Use .mp3, .wav, .m4a, or .ogg.',
      noBgHint: 'No background music loaded.',
      bgVolumeLabel: 'Normal volume',
      bgDuckedLabel: 'Ducked volume (during speech)',
      bgFadeOutLabel: 'Fade out (sec)',
      bgLoopLabel: 'Loop music across whole tutorial',
      chaptersHeading: 'Auto-Calculated YouTube Chapters & Kit',
      chaptersSubtitle: 'Timestamps update automatically from scene durations, Match-Video trims, and transitions.',
      copyKitBtn: 'Copy YouTube Kit',
      copiedLabel: 'Copied',
      exportSprintNote:
        'Ready to publish? Scroll to the YouTube MP4 Export & Metadata Kit panel below to render locally via FFmpeg WASM.',
    },
    modals: {
      closeBtn: 'Close',
      importDeckTitle: 'Import from LinkedIn Slides',
      importDeckSubtitle: 'Convert any saved carousel from your local LinkedIn Slides library into an editable TutoVideo project.',
      importDeckEmpty: 'No saved LinkedIn Slide decks found in this browser yet.',
      importDeckLoading: 'Loading local LinkedIn Decks...',
      importDeckUseBtn: 'Import as TutoVideo',
      importDeckSlidesUnit: 'slides',
      jsonTitle: 'Project JSON Backup & Transfer',
      jsonSubtitle: 'Export your TutoVideo scene configuration as JSON or import a previously saved bundle (media blobs remain local to this browser).',
      downloadJsonBtn: 'Download JSON',
      uploadJsonLabel: 'Import JSON file',
      uploadJsonHint: 'Select a .json TutoVideo bundle file.',
      importSuccess: 'Project imported cleanly.',
    },
    player: {
      windowTitle: 'Hybrid Video-in-Slide Player',
      fullscreenTitle: 'Fullscreen Hybrid Presentation',
      playBtn: 'Play',
      pauseBtn: 'Pause',
      restartBtn: 'Restart',
      prevSlideAria: 'Previous slide',
      nextSlideAria: 'Next slide',
      loopOnLabel: 'Loop On',
      loopOffLabel: 'Loop Off',
      muteAllBtn: 'Mute All',
      unmuteAllBtn: 'Unmute',
      hideHudBtn: 'Clean HUD (H)',
      showHudBtn: 'Show HUD (H)',
      enterFullscreenBtn: 'Fullscreen (F)',
      exitFullscreenBtn: 'Exit Fullscreen',
      closeBtn: 'Close',
      notesBtn: 'Speaker Notes',
      noNotesHint: 'No speaker notes for this slide.',
      scrubAria: 'Presentation timeline position',
      preloadHint: 'Next slide video preloaded',
      keyboardHint: 'Space / K: Play-Pause · ← →: Slides · H: Clean HUD · F: Fullscreen · Esc: Exit',
    },
    exportPanel: {
      heading: 'YouTube MP4 Export & Metadata Kit',
      subtitle:
        'Rasterize slides (with transparent video cutouts), mix per-slide voiceovers and ducked music, and encode a fast-start H.264 MP4 100% locally via FFmpeg WASM.',
      exportMp4Btn: 'Render & Download MP4',
      exportingBtn: 'Rendering MP4...',
      cancelBtn: 'Cancel',
      downloadMp4AgainBtn: 'Download MP4',
      downloadThumbnailBtn: 'Download Slide 1 PNG',
      generatingThumbnailBtn: 'Generating PNG...',
      advancedSettingsLabel: 'Encoding settings',
      presetLabel: 'x264 speed preset',
      presetUltrafast: 'Ultrafast',
      presetSuperfast: 'Superfast',
      presetVeryfast: 'Veryfast',
      crfLabel: 'Video quality (CRF)',
      crfHigh: 'High (20)',
      crfBalanced: 'Balanced (23)',
      crfCompact: 'Compact (28)',
      audioBitrateLabel: 'AAC audio bitrate',
      transitionsToggleLabel: 'Include slide transitions (xfade)',
      faststartToggleLabel: 'Optimize for web streaming (faststart)',
      phaseRasterizing: 'Rasterizing slides',
      phaseLoadingCore: 'Loading FFmpeg WASM core',
      phaseWritingInputs: 'Writing media blobs to WASM FS',
      phaseEncoding: 'Compositing & encoding MP4',
      phaseFinalizing: 'Finalizing MP4 & thumbnail',
      cancelledMsg: 'MP4 export cancelled.',
      failedError: 'FFmpeg MP4 export failed. Verify your media clips and try again.',
      readyHeading: 'Export ready',
      thumbnailHeading: 'Slide 1 Thumbnail PNG',
      kitHeading: 'Copy-Ready YouTube Metadata',
      kitSubtitle: 'Copy individual fields or the complete upload kit directly into YouTube Studio.',
      titleLabel: 'Title',
      descriptionLabel: 'Description',
      chaptersLabel: 'Chapters (00:00)',
      tagsLabel: 'Tags & Hashtags',
      noDescriptionHint: 'Add a project description under Project & Theme.',
      noTagsHint: 'Add comma-separated tags under Project & Theme.',
      copyBtn: 'Copy',
      copyAllKitBtn: 'Copy Full YouTube Kit',
      copiedLabel: 'Copied',
      captionsHeading: 'Subtitles & Captions (.srt / .vtt)',
      captionsSubtitle: 'Optional timed caption tracks derived locally from per-slide speaker notes and scene timestamps.',
      captionsFallbackToggle: 'Use slide headline & body when speaker notes are empty',
      captionsCueUnit: 'cues',
      captionsEmptyHint: 'Add speaker notes on any slide (or enable the slide-text fallback above) to generate timed captions.',
      downloadSrtBtn: 'Download .srt',
      downloadVttBtn: 'Download .vtt',
      copySrtBtn: 'Copy .srt',
      captionsPreviewLabel: 'Preview generated cues',
    },
    layoutNames: {
      cover: 'Cover / Intro',
      points: 'Key Points',
      steps: 'Numbered Steps',
      metric: 'Big Metric',
      comparison: 'Side-by-Side Comparison',
      code: 'Code Snippet',
      visual: 'Visual / Video Demo',
      cta: 'Wrap-Up & CTA',
    },
    syncModeNames: {
      'match-video': 'Match Video Length',
      'clip-to-slide': 'Clip Inside Slide',
      'background-loop': 'Full-Bleed Background Loop',
    },
    transitionNames: {
      none: 'Cut (None)',
      fade: 'Crossfade',
      slideleft: 'Slide Left',
      wipeleft: 'Wipe Left',
    },
  },
  fr: {
    eyebrow: 'AI Studio · Atelier Hybride Slides & Vidéo',
    title: 'TutoVideo Builder',
    subtitle:
      'Concevez vos diapositives de tutoriel, intégrez des captures vidéo découpées ou des clips IA de 10s dans n’importe quelle slide, ajoutez voix off par scène et musique de fond, et lisez le tout sans latence — 100 % localement dans votre navigateur.',
    backToStudio: 'Retour à AI Studio',
    readBestPracticesCta: 'Guide Tutoriels Hybrides',
    toolbar: {
      projectLabel: 'Projets enregistrés',
      newProjectBtn: 'Nouveau projet',
      duplicateProjectBtn: 'Dupliquer',
      deleteProjectBtn: 'Supprimer',
      importLinkedInBtn: 'Importer un Deck LinkedIn',
      jsonBackupBtn: 'Sauvegarde JSON',
      playPresentationBtn: 'Lire l’aperçu hybride',
      fullscreenBtn: 'Plein écran',
      exportYoutubeBtn: 'Exporter MP4',
      aspectLabel: 'Format vidéo',
      aspectYoutube: '16:9 YouTube',
      aspectShorts: '9:16 Shorts',
      resolutionLabel: 'Qualité cible',
      savedLocally: 'Sauvegardé en IndexedDB',
      defaultProjectTitle: 'Tutoriel Vidéo sans titre',
    },
    storage: {
      heading: 'Stockage média local',
      blobsLabel: 'Blobs média',
      mediaUsedLabel: 'Volume média',
      quotaUsedLabel: 'Quota navigateur',
      purgeBtn: 'Purger les blobs inutilisés',
      purgingBtn: 'Purge...',
      purgeResultPrefix: 'Libéré',
      purgeNothing: 'Aucun blob orphelin détecté.',
    },
    tabs: {
      sceneMedia: 'Scène & Média',
      projectTheme: 'Projet & Thème',
      audioChapters: 'Audio & Chapitres',
    },
    stage: {
      previewHeading: 'Scène Live Slide + Vidéo',
      downloadPngBtn: 'Télécharger Slide PNG',
      downloadingPngBtn: 'Rendu PNG...',
      pngReadyPrefix: 'PNG téléchargé pour la scène',
      pngError: 'Impossible de générer le PNG de cette scène.',
      videoAttachedLabel: 'Couche vidéo',
      voiceoverAttachedLabel: 'Voix off',
      bgAudioActiveLabel: 'Musique fond',
    },
    timeline: {
      heading: 'Séquence des scènes & Chapitres',
      totalDurationLabel: 'Total',
      slidesCountLabel: 'scènes',
      addSlideBtn: 'Ajouter une scène',
      duplicateSlideAria: 'Dupliquer la scène',
      moveLeftAria: 'Avancer la scène',
      moveRightAria: 'Reculer la scène',
      deleteSlideAria: 'Supprimer la scène',
      slidePrefix: 'Scène',
      videoBadge: 'Vidéo',
      imageBadge: 'Image',
      qrBadge: 'QR',
      voiceoverBadge: 'VO',
    },
    sceneEditor: {
      slideCounterPrefix: 'Scène',
      addSlideBtn: 'Ajouter une scène',
      moveUpAria: 'Monter la scène',
      moveDownAria: 'Descendre la scène',
      duplicateSlideAria: 'Dupliquer la scène',
      deleteSlideAria: 'Supprimer la scène',
      layoutLabel: 'Mise en page',
      eyebrowLabel: 'Surtitre / Section',
      headlineLabel: 'Titre principal',
      bodyLabel: 'Texte d’accompagnement',
      itemsLabel: 'Points / étapes (1 par ligne)',
      itemsHint: 'Jusqu’à 4 éléments affichés proprement sur la slide.',
      metricValueLabel: 'Valeur clé',
      metricLabelField: 'Description de l’indicateur',
      leftTitleLabel: 'Titre colonne gauche',
      leftItemsLabel: 'Éléments colonne gauche (1 par ligne)',
      rightTitleLabel: 'Titre colonne droite',
      rightItemsLabel: 'Éléments colonne droite (1 par ligne)',
      codeSnippetLabel: 'Extrait de code',
      codeCaptionLabel: 'Légende du code',
      ctaLabelField: 'Libellé du bouton CTA',
      chapterTitleLabel: 'Titre du chapitre YouTube (optionnel)',
      chapterTitlePlaceholder: 'Par défaut : titre de la scène',
      speakerNotesLabel: 'Notes orateur (privées)',
      speakerNotesPlaceholder: 'Points clés ou mémo de narration pour cette scène...',
      timingHeading: 'Durée & Transition de la scène',
      durationLabel: 'Durée de la slide (s)',
      durationAutoHint: 'Durée synchronisée automatiquement sur le clip découpé (mode Match Vidéo).',
      transitionLabel: 'Transition vers la scène suivante',
      transitionDurationLabel: 'Durée transition (s)',
    },
    mediaPicker: {
      heading: 'Visuel ou Couche Vidéo de la scène',
      modeNone: 'Aucun',
      modeImage: 'Image',
      modeQr: 'QR Code',
      modeVideo: 'Vidéo',
      imageDropzoneTitle: 'Glissez ou collez une image',
      imageDropzoneHint: 'PNG, JPG, WebP ou SVG compressé localement.',
      chooseImageBtn: 'Choisir une image',
      compressingImage: 'Compression de l’image...',
      imageReadyLabel: 'Image prête',
      presetsHeading: 'Visuels intégrés du studio',
      fitLabel: 'Cadrage',
      fitContain: 'Contenir',
      fitCover: 'Couvrir',
      altLabel: 'Texte alternatif',
      altPlaceholder: 'Décrivez le visuel',
      captionLabel: 'Légende (optionnel)',
      captionPlaceholder: 'Courte légende sous l’image',
      removeMediaBtn: 'Retirer le média',
      corsWarning: 'Les URLs http(s) externes ne peuvent pas être dessinées sur canvas. Importez ou collez une image locale.',
      invalidImageError: 'Fichier image non valide ou illisible.',
      qrUrlLabel: 'URL de destination',
      qrUrlPlaceholder: 'https://...',
      qrLabelField: 'Libellé QR (optionnel)',
      qrLabelPlaceholder: 'Scanner pour ouvrir',
      qrInvalidHint: 'Saisissez une URL http(s):// valide.',
      videoDropzoneTitle: 'Glissez un clip .mp4, .webm ou .mov ici',
      videoDropzoneHint: 'Stocké en Blob IndexedDB (jamais en Base64 ni envoyé sur serveur).',
      chooseVideoBtn: 'Choisir un clip vidéo',
      replaceVideoBtn: 'Remplacer la vidéo',
      importingVideo: 'Analyse vidéo & capture miniature...',
      unsupportedVideoError: 'Format vidéo non supporté. Choisissez .mp4, .webm ou .mov.',
      videoImportFailed: 'Impossible de décoder cette vidéo dans le navigateur.',
      videoSourceLabel: 'Clip attaché',
      trimInLabel: 'Début (In)',
      trimOutLabel: 'Fin (Out)',
      trimmedDurationLabel: 'Durée utile',
      syncModeLabel: 'Mode de synchronisation vidéo / slide',
      syncModeDescriptions: {
        'match-video': 'La durée de la slide s’aligne automatiquement sur le clip découpé.',
        'clip-to-slide': 'La slide garde sa durée fixe ; le clip joue (ou boucle si activé).',
        'background-loop': 'Vidéo en boucle plein cadre derrière un voile de lisibilité.',
      },
      muteVideoBtn: 'Couper le son',
      unmuteVideoBtn: 'Activer le son',
      videoVolumeLabel: 'Volume du clip',
      loopVideoLabel: 'Boucler le clip pendant la slide',
    },
    voiceover: {
      heading: 'Voix off par scène',
      subtitle: 'Enregistrez au micro (.webm/.ogg) ou importez un fichier audio (.mp3, .wav, .m4a, .ogg, .webm).',
      chooseBtn: 'Importer audio',
      replaceBtn: 'Remplacer fichier',
      recordBtn: 'Enregistrer micro',
      retakeBtn: 'Réenregistrer',
      stopRecordBtn: 'Arrêter & sauver',
      cancelRecordBtn: 'Annuler',
      recordingLabel: 'Enregistrement actif',
      savingRecordLabel: 'Sauvegarde...',
      previewPlayBtn: 'Écouter la prise',
      previewStopBtn: 'Arrêter l’écoute',
      removeBtn: 'Retirer',
      loadingLabel: 'Chargement audio...',
      unsupportedError: 'Format audio non supporté. Utilisez .mp3, .wav, .m4a, .ogg ou .webm.',
      micUnsupportedError: 'L’enregistrement micro (MediaRecorder) est indisponible dans ce navigateur.',
      micDeniedError: 'Accès microphone refusé ou aucun périphérique audio détecté.',
      micEmptyError: 'Enregistrement vide. Vérifiez votre microphone et réessayez.',
      emptyHint: 'Aucune voix off attachée à cette scène.',
      volumeLabel: 'Volume voix off',
    },
    projectPanel: {
      titleLabel: 'Titre du tutoriel / YouTube',
      titlePlaceholder: 'Ex. Construire un pipeline AI Studio local-first',
      descriptionLabel: 'Description YouTube',
      descriptionPlaceholder: 'Résumé, liens utiles et contexte pour les spectateurs...',
      tagsLabel: 'Tags (séparés par virgule)',
      tagsHint: 'Jusqu’à 15 tags ; #Shorts est ajouté automatiquement en 9:16.',
      themeLabel: 'Thème visuel',
      authorNameLabel: 'Nom de l’auteur',
      authorHandleLabel: 'Identifiant (@handle)',
      authorRoleLabel: 'Rôle / pied de page',
      showSlideNumbersLabel: 'Afficher les numéros (01 / 04)',
      defaultDurationLabel: 'Durée par défaut (s)',
      defaultTransitionLabel: 'Transition par défaut',
      applyDefaultsBtn: 'Appliquer ces réglages à toutes les scènes',
      appliedDefaultsNote: 'Durée et transition par défaut appliquées à toutes les scènes.',
    },
    audioChapters: {
      bgAudioHeading: 'Musique de fond continue',
      bgAudioSubtitle: 'Piste d’ambiance optionnelle (.mp3, .wav, .m4a, .ogg) avec atténuation automatique pendant les voix off ou vidéos sonores.',
      chooseBgBtn: 'Charger une musique',
      replaceBgBtn: 'Remplacer la piste',
      removeBgBtn: 'Retirer la piste',
      loadingBg: 'Lecture des métadonnées audio...',
      unsupportedAudioError: 'Format audio non supporté. Utilisez .mp3, .wav, .m4a ou .ogg.',
      noBgHint: 'Aucune musique de fond chargée.',
      bgVolumeLabel: 'Volume normal',
      bgDuckedLabel: 'Volume atténué (pendant narration)',
      bgFadeOutLabel: 'Fondu de fin (s)',
      bgLoopLabel: 'Boucler la musique sur tout le tutoriel',
      chaptersHeading: 'Chapitres & Kit YouTube calculés',
      chaptersSubtitle: 'Horodatages recalculés automatiquement selon la durée des scènes, les découpes vidéo et les transitions.',
      copyKitBtn: 'Copier le kit YouTube',
      copiedLabel: 'Copié',
      exportSprintNote:
        'Prêt à publier ? Utilisez le panneau Export MP4 YouTube & Kit ci-dessous pour générer la vidéo localement via FFmpeg WASM.',
    },
    modals: {
      closeBtn: 'Fermer',
      importDeckTitle: 'Importer depuis LinkedIn Slides',
      importDeckSubtitle: 'Convertissez n’importe quel carrousel enregistré localement dans LinkedIn Slides en projet TutoVideo éditable.',
      importDeckEmpty: 'Aucun carrousel LinkedIn enregistré dans ce navigateur.',
      importDeckLoading: 'Chargement des decks LinkedIn...',
      importDeckUseBtn: 'Importer dans TutoVideo',
      importDeckSlidesUnit: 'slides',
      jsonTitle: 'Sauvegarde & Transfert JSON',
      jsonSubtitle: 'Exportez la structure du projet TutoVideo en JSON ou importez un fichier existant (les blobs média restent locaux au navigateur).',
      downloadJsonBtn: 'Télécharger le JSON',
      uploadJsonLabel: 'Importer un fichier JSON',
      uploadJsonHint: 'Sélectionnez un fichier .json TutoVideo.',
      importSuccess: 'Projet importé avec succès.',
    },
    player: {
      windowTitle: 'Lecteur Hybride Vidéo-dans-Slide',
      fullscreenTitle: 'Présentation Hybride Plein Écran',
      playBtn: 'Lire',
      pauseBtn: 'Pause',
      restartBtn: 'Début',
      prevSlideAria: 'Slide précédente',
      nextSlideAria: 'Slide suivante',
      loopOnLabel: 'Boucle activée',
      loopOffLabel: 'Boucle désactivée',
      muteAllBtn: 'Tout couper',
      unmuteAllBtn: 'Son actif',
      hideHudBtn: 'HUD épuré (H)',
      showHudBtn: 'Afficher HUD (H)',
      enterFullscreenBtn: 'Plein écran (F)',
      exitFullscreenBtn: 'Quitter plein écran',
      closeBtn: 'Fermer',
      notesBtn: 'Notes orateur',
      noNotesHint: 'Aucune note orateur pour cette slide.',
      scrubAria: 'Curseur de lecture de la présentation',
      preloadHint: 'Vidéo suivante préchargée',
      keyboardHint: 'Espace / K : Lecture-Pause · ← → : Scènes · H : HUD épuré · F : Plein écran · Échap : Quitter',
    },
    exportPanel: {
      heading: 'Export MP4 YouTube & Kit Métadonnées',
      subtitle:
        'Pixellise vos slides (avec découpe transparente pour les vidéos), mixe voix off par scène et musique atténuée, et encode un MP4 H.264 100 % localement via FFmpeg WASM.',
      exportMp4Btn: 'Générer & Télécharger MP4',
      exportingBtn: 'Encodage MP4...',
      cancelBtn: 'Annuler',
      downloadMp4AgainBtn: 'Télécharger MP4',
      downloadThumbnailBtn: 'Télécharger Miniature Slide 1 PNG',
      generatingThumbnailBtn: 'Génération PNG...',
      advancedSettingsLabel: 'Paramètres d’encodage',
      presetLabel: 'Vitesse x264',
      presetUltrafast: 'Ultrarapide',
      presetSuperfast: 'Très rapide',
      presetVeryfast: 'Rapide+',
      crfLabel: 'Qualité vidéo (CRF)',
      crfHigh: 'Haute (20)',
      crfBalanced: 'Équilibrée (23)',
      crfCompact: 'Compacte (28)',
      audioBitrateLabel: 'Débit audio AAC',
      transitionsToggleLabel: 'Inclure les transitions (xfade)',
      faststartToggleLabel: 'Optimiser pour le streaming (faststart)',
      phaseRasterizing: 'Rendu des diapositives',
      phaseLoadingCore: 'Chargement du cœur FFmpeg WASM',
      phaseWritingInputs: 'Écriture des médias en mémoire WASM',
      phaseEncoding: 'Composition & encodage MP4',
      phaseFinalizing: 'Finalisation MP4 & miniature',
      cancelledMsg: 'Export MP4 annulé.',
      failedError: 'Échec de l’export MP4 FFmpeg. Vérifiez vos clips et réessayez.',
      readyHeading: 'Export prêt',
      thumbnailHeading: 'Miniature Slide 1 PNG',
      kitHeading: 'Kit Métadonnées YouTube',
      kitSubtitle: 'Copiez chaque champ ou le kit complet directement dans YouTube Studio.',
      titleLabel: 'Titre',
      descriptionLabel: 'Description',
      chaptersLabel: 'Chapitres (00:00)',
      tagsLabel: 'Tags & Hashtags',
      noDescriptionHint: 'Ajoutez une description dans l’onglet Projet & Thème.',
      noTagsHint: 'Ajoutez des tags séparés par virgule dans Projet & Thème.',
      copyBtn: 'Copier',
      copyAllKitBtn: 'Copier tout le Kit YouTube',
      copiedLabel: 'Copié',
      captionsHeading: 'Sous-titres (.srt / .vtt)',
      captionsSubtitle: 'Pistes de sous-titres générées localement depuis les notes orateur et horodatages des scènes.',
      captionsFallbackToggle: 'Utiliser titres et textes des slides si les notes orateur sont vides',
      captionsCueUnit: 'sous-titres',
      captionsEmptyHint: 'Ajoutez des notes orateur sur une scène (ou activez le repli sur le texte de la slide) pour générer les sous-titres.',
      downloadSrtBtn: 'Télécharger .srt',
      downloadVttBtn: 'Télécharger .vtt',
      copySrtBtn: 'Copier .srt',
      captionsPreviewLabel: 'Aperçu des sous-titres générés',
    },
    layoutNames: {
      cover: 'Couverture / Intro',
      points: 'Points clés',
      steps: 'Étapes numérotées',
      metric: 'Chiffre clé',
      comparison: 'Comparatif 2 colonnes',
      code: 'Extrait de code',
      visual: 'Visuel / Démo Vidéo',
      cta: 'Conclusion & CTA',
    },
    syncModeNames: {
      'match-video': 'Caler sur la vidéo',
      'clip-to-slide': 'Clip dans la slide',
      'background-loop': 'Boucle plein cadre (fond)',
    },
    transitionNames: {
      none: 'Coupe franche',
      fade: 'Fondu enchaîné',
      slideleft: 'Glissement gauche',
      wipeleft: 'Balayage gauche',
    },
  },
};

export function getTutoVideoCopy(locale: Locale): TutoVideoCopy {
  return TUTO_VIDEO_COPY[locale];
}
