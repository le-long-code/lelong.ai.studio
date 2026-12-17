---
id: tutovideo-hybrid-tutorials
locale: fr
slug: tutovideo-tutoriels-hybrides
alternateSlug: tutovideo-hybrid-tutorials
title: TutoVideo Builder — Slides hybrides, voix off micro, sous-titres & export MP4 local
description: >-
  Guide pratique complet pour produire des tutoriels techniques 100 % côté
  navigateur : slides structurées + clips vidéo découpés, enregistrement voix
  off au microphone via MediaRecorder, génération de sous-titres SRT/WebVTT et
  export MP4 YouTube 16:9 ou 9:16 par FFmpeg WASM.
category: Vidéo & Création Technique
readTime: 10 min de lecture
updatedAt: Décembre 2026
published: true
tags:
  - TutoVideo Builder
  - FFmpeg WASM
  - MediaRecorder
  - Sous-titres SRT
  - Tutoriels YouTube
---

## Pourquoi combiner slides structurées et vidéos intégrées

Les captures d’écran brutes manquent souvent de repères d’architecture, tandis que des slides statiques peinent à démontrer une exécution réelle. **TutoVideo Builder** réunit les deux sur une seule timeline **100 % locale dans votre navigateur**, propulsée par HTML5 Canvas, `MediaRecorder`, `IndexedDB` (`lelong-tuto-video-db`) et FFmpeg WASM mono-thread.

Ouvrez l’atelier sur [/fr/ai-studio/tuto-video](/fr/ai-studio/tuto-video) (version anglaise : [/ai-studio/tuto-video](/ai-studio/tuto-video)).

---

## 1. Construire vos scènes hybrides (16:9 YouTube vs. 9:16 Shorts)

Chaque projet cible soit le **16:9 paysage** (`1280×720` / `1920×1080`) pour YouTube classique, soit le **9:16 vertical** (`720×1280` / `1080×1920`) pour YouTube Shorts :

- **Réutiliser vos carrousels LinkedIn** : cliquez sur **Importer un Deck LinkedIn** directement dans TutoVideo Builder (ou sur **Exporter en vidéo YouTube dans TutoVideo** depuis [/fr/ai-studio/linkedin-slides](/fr/ai-studio/linkedin-slides)) pour convertir un carrousel existant en storyboard vidéo avec thèmes, images locales, QR codes et tags `#`.
- **Pré-assembler vos clips IA de 10s** : enchaînez vos séquences Gemini ou Google Flow dans [Assembleur Vidéo 10s](/fr/ai-studio/video-builder), puis encadrez les meilleurs extraits dans des scènes `Visuel`, `Points clés` ou `Code`.

### Choisir le bon mode de synchronisation vidéo / slide

Chaque diapositive accepte un clip local `.mp4`, `.webm` ou `.mov` avec bornes **Début (In) / Fin (Out)** et trois modes de synchronisation :

| Mode de synchro | Comportement temporel | Placement visuel | Cas d’usage idéal |
| :--- | :--- | :--- | :--- |
| **`match-video`** | La durée de la slide s’aligne sur `trimEnd - trimStart` | Fenêtre découpée dans la slide (`Contenir` ou `Couvrir`) | Démonstrations terminal ou UI commentées du début à la fin |
| **`clip-to-slide`** | La slide garde sa durée fixe ; un clip plus court fige sa dernière image ou boucle | Fenêtre découpée dans la slide | Courts extraits illustrant des points clés |
| **`background-loop`** | Clip bouclé plein cadre sous un voile de lisibilité | Tout le canvas `16:9` / `9:16` | Ouvertures animées, couvertures ou écrans de conclusion |

Lors de l’encodage MP4, chaque slide est pixellisée sur HTML5 Canvas avec une fenêtre transparente `clearRect()` (`videoCutoutMode: 'transparent'`), puis superposée par FFmpeg (`overlay=0:0:shortest=1`) au-dessus de la vidéo redimensionnée pour conserver typographie, blocs de code et bordures nettes.

---

## 2. Enregistrer la voix off au microphone par scène (`MediaRecorder`)

Plutôt que d’enregistrer une longue piste audio d’un seul bloc — où la moindre hésitation oblige à tout recommencer — enregistrez **scène par scène** dans la carte **Voix off par scène** :

1. **Rédigez vos notes orateur** : notez vos points clés dans **Notes orateur (privées)** pour garder un prompteur lisible pendant la prise (et générer vos sous-titres `.srt` / `.vtt` dans la foulée).
2. **Enregistrez directement au micro** : cliquez sur **Enregistrer micro** et autorisez le microphone. Un vumètre / forme d’onde temps réel (`AnalyserNode`) et un chronomètre `mm:ss.d` affichent le signal pendant la capture en `.webm` (`audio/webm;codecs=opus`) ou `.ogg` (`audio/ogg;codecs=opus`).
3. **Écouter et réenregistrer** : cliquez sur **Arrêter & sauver** pour stocker le `Blob` en `IndexedDB` (`lelong-tuto-video-db`). Réécoutez la prise via **Écouter la prise**, ou cliquez sur **Réenregistrer** (l’annulation préserve votre prise précédente).
4. **Mixer avec la musique de fond** : ajoutez une piste d’ambiance dans **Audio & Chapitres** (`volume ~0.25`, `volume atténué ~0.10`, `fondu ~1.5s`). `HybridSlidePlayer` et le filtre `amix` FFmpeg baissent automatiquement la musique dès qu’une voix off ou vidéo sonore joue.

---

## 3. Répéter avec le Lecteur Hybride & le Mode Épuré (`H`)

Avant de lancer l’encodage, ouvrez **Lire l’aperçu hybride** ou **Plein écran** pour valider le rythme complet :

- **`Espace` / `K`** : lecture ou pause synchronisée des slides, vidéos incrustées, voix off et musique
- **`←` / `→`** : navigation directe entre scènes
- **`H` (HUD épuré)** : masque l’interface du lecteur pour relire ou capturer proprement l’écran
- **`F`** : mode plein écran
- **Notes orateur** : panneau privé pour lire votre script durant la répétition

---

## 4. Générer les sous-titres `.srt` / `.vtt` et exporter vers YouTube

Descendez jusqu’au panneau **Export MP4 YouTube & Kit Métadonnées** pour préparer tous vos fichiers localement :

1. **Sous-titres chronométrés (`.srt` & `.vtt`)** :
   - Les sous-titres sont calculés localement à partir des **Notes orateur** de chaque scène et de leurs créneaux exacts (en tenant compte des durées `match-video` et des recouvrements `xfade`).
   - Les paragraphes longs sont découpés automatiquement en segments proportionnels (2 lignes d’environ 42 caractères max) et les séquences `-->` sont assainies.
   - Cochez si besoin **Utiliser titres et textes des slides si les notes orateur sont vides**, prévisualisez le rendu, puis cliquez sur **Télécharger .srt** (compatible YouTube Studio) ou **Télécharger .vtt** (lecteurs web HTML5 `<track>`).
2. **Rendu MP4 + Miniature PNG Slide 1** :
   - Cliquez sur **Générer & Télécharger MP4** pour encoder localement en H.264 + AAC (`+faststart`) via `/ffmpeg/worker.js` sans envoi serveur ni en-têtes COOP/COEP complexes.
   - Cliquez sur **Télécharger Miniature Slide 1 PNG** pour obtenir une vignette YouTube nette reprenant votre mise en page.
3. **Kit Métadonnées prêt à copier** :
   - Copiez en un clic **Titre**, **Description**, **Chapitres `00:00`** recalculés et **Tags** (`#Shorts` ajouté automatiquement en `9:16`).

---

## 5. Confidentialité, stockage local et checklist avant publication

- **Zéro envoi serveur** : projets, clips découpés, prises micro `.webm`/`.ogg`, pistes `.srt`/`.vtt` et exports `.mp4` restent strictement sur votre poste.
- **Nettoyage du stockage navigateur** : dans **Projet & Thème → Stockage média local**, cliquez sur **Purger les blobs inutilisés** après suppression de scènes ou anciennes prises micro pour libérer l’espace `lelong-tuto-video-db`.
- **Checklist rapide** :
  - [ ] Cadrage (`Contenir` / `Couvrir`) et volume audio vérifiés sur chaque scène vidéo.
  - [ ] Notes orateur renseignées et sous-titres `.srt` cohérents avec l’option de transitions.
  - [ ] Titre de chapitre YouTube explicite dès `00:00` sur la Slide 1.

---

## Liens utiles

Spécifications web média officielles, outillage FFmpeg WASM et dépôts de référence associés à ce guide :

| Catégorie | Ressource | Lien |
| :--- | :--- | :--- |
| Application en direct | TutoVideo Builder (ce site) | [/fr/ai-studio/tuto-video](/fr/ai-studio/tuto-video) |
| Documentation officielle | MDN Web Docs — API MediaStream Recording (`MediaRecorder`) | [developer.mozilla.org — MediaRecorder](https://developer.mozilla.org/fr/docs/Web/API/MediaRecorder) |
| Documentation officielle | MDN Web Docs — API WebVTT & sous-titres | [developer.mozilla.org — WebVTT](https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API) |
| Documentation officielle | Aide YouTube — Formats de sous-titres pris en charge (`.srt` / `.vtt`) | [support.google.com — Sous-titres YouTube](https://support.google.com/youtube/answer/2734698?hl=fr) |
| Site officiel | Projet officiel FFmpeg | [ffmpeg.org](https://ffmpeg.org/) |
| Dépôt GitHub | FFmpeg.wasm (`ffmpegwasm/ffmpeg.wasm`) | [github.com/ffmpegwasm/ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) |
| Profil GitHub | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |
