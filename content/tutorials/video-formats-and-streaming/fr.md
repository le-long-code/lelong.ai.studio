---
id: video-formats-and-streaming
locale: fr
slug: formats-video-et-streaming
alternateSlug: video-formats-and-streaming
title: Guide complet des formats vidéo, codecs et streaming sur hébergement mutualisé
description: >-
  Référence technique comparant MP4 (H.264 Faststart), HLS (.m3u8 + .ts), WebM
  (VP9), H.265 et AV1 — avec calcul de débit en 1080p, limites FFmpeg WASM et
  configurations Apache/Nginx pour hébergement mutualisé.
category: Médias & Streaming
readTime: 9 min de lecture
updatedAt: Décembre 2026
published: true
tags:
  - MP4
  - HLS
  - WebM
  - FFmpeg
  - Hébergement mutualisé
---

## Conteneurs vs codecs vidéo et audio

Pour choisir le bon format d’export dans un outil de montage vidéo web, il faut distinguer le **conteneur** (l’enveloppe ou la playlist) des **codecs** (les algorithmes de compression à l’intérieur) :

- **Conteneur / format de livraison :** Définit l’organisation des images, de l’audio et des métadonnées de recherche — par exemple `.mp4` (ISO BMFF), `.webm` (sous-ensemble Matroska) ou `.m3u8` + `.ts`/`.m4s` (HTTP Live Streaming).
- **Codec vidéo :** Compresse le flux d’images dans le temps et l’espace — par exemple **H.264 (AVC)**, **VP9**, **H.265 (HEVC)** ou **AV1**.
- **Codec audio :** Compresse la voix off et la musique — généralement **AAC-LC** (dans MP4 et HLS) ou **Opus** (dans WebM).

Comme les navigateurs et serveurs HTTP négocient la lecture selon le type MIME du conteneur *et* les codecs supportés, ce couple conditionne le temps de démarrage, la bande passante et la compatibilité mobile.

## Comprendre le débit et la taille (pourquoi du 1080p pèse ~1 Mo/sec)

Constater un poids d’environ **1 Mo par seconde** (~60 Mo par minute) sur un export MP4 1920×1080 issu de clips IA ou de scènes animées est tout à fait réaliste — cela correspond exactement aux standards de diffusion :

```text
1 Mo/sec = 1 048 576 octets/s × 8 bits ≈ 8,39 Mbps (60 Mo/min)
```

À titre de comparaison, YouTube recommande officiellement **8 Mbps** (~1 Mo/sec) pour du 1080p à 30 i/s, et **12 Mbps** (~1,5 Mo/sec) en 60 i/s. Trois mécanismes expliquent ce débit d’environ **1 Mo/sec** dans un export navigateur :

- **Complexité visuelle des clips IA :** Les séquences générées par IA (travellings, variations lumineuses, textures et grain synthétique) changent fortement d’une image à l’autre. L’encodage à qualité constante (**`CRF`**, ex. `libx264 -crf 23`) alloue donc **5 à 10 Mbps** (~0,6 à 1,25 Mo/sec) pour préserver les détails, contre **0,3 à 1 Mbps** pour de simples slides statiques.
- **Compromis vitesse `ultrafast` en WASM :** FFmpeg WASM mono-thread utilise par défaut `-preset ultrafast` pour éviter des exports interminables dans le navigateur. Or `ultrafast` désactive les images B et l’optimisation entropique CABAC, produisant des fichiers **25 à 50 % plus lourds** que `veryfast` ou `medium` à qualité visuelle équivalente.
- **Part négligeable de l’audio :** Une piste stéréo AAC à `128 kbps` ne consomme que `~0,96 Mo/min` (~16 Ko/sec) — plus de 98 % d’un fichier à 1 Mo/sec provient donc du flux vidéo 1080p.

> **À retenir :** À **~1 Mo/sec (~8,4 Mbps)**, une vidéo 1080p de 3 minutes pèse **~180 Mo**. Sur hébergement mutualisé, un spectateur a besoin d’une connexion >10 Mbps stable pour éviter les micro-coupures — d’où l’intérêt majeur d’activer `+faststart`, de découper en **HLS (`.m3u8` + segments `.ts` de 6s)** ou d’optimiser l’encodage (`Veryfast`, `CRF 28` ou **WebM VP9**).

## Tableau comparatif des formats vidéo

| Format & codecs | Navigateurs & hébergement | Poids & vitesse WASM | Usage recommandé |
| --- | --- | --- | --- |
| **MP4 (H.264 + AAC + Faststart)** | Universelle (desktop, iOS, Android) ; HTTP `Range` (`206`) | Référence (1,0×) ; rapide (`ultrafast` / `stream-copy`) | Balise `<video>` par défaut, YouTube, LinkedIn, livraison client |
| **HLS (`.m3u8` + `.ts` H.264/AAC)** | Natif Safari/iOS ; Chrome/Firefox via `hls.js` ; fichiers statiques | ~1,05× (+5 % TS) ; rapide (`libx264` + images clés alignées) | Vidéos longues sur mutualisé, avance rapide, économie de débit |
| **WebM (VP9 + Opus)** | Chrome, Firefox, Edge, Safari 17+ ; HTTP `Range` (`206`) | ~25–40 % plus léger ; lent en WASM mono-thread (`libvpx-vp9`) | Intégration web ouverte où la légèreté prime sur le temps d’export |
| **MP4 (H.265 / HEVC)** | Natif Apple/Safari ; inégal sur Linux/anciens navigateurs ; `Range` | ~30–45 % plus léger ; très lent en WASM (`libx265`) | Écosystème Apple ou archivage compact |
| **MP4 / WebM (AV1)** | Desktop récent + iPhone 15 Pro+ / Safari 17+ ; HTTP `Range` | ~40–50 % plus léger ; inadapté au WASM (`libaom` absent) | Pipelines de transcodage côté serveur ou cloud |

## Streaming progressif MP4 vs HLS statique sur hébergement mutualisé

Un hébergement mutualisé classique (Apache, LiteSpeed ou Nginx) ne fait **pas** tourner de serveur média RTMP/WebRTC dédié. Il gère pourtant nativement le streaming progressif et le streaming segmenté HLS, car tous deux reposent uniquement sur des fichiers statiques HTTP.

### Option A : MP4 progressif avec `-movflags +faststart`

Par défaut, FFmpeg écrit l’index du fichier MP4 (l’atome `moov`) à la **fin** du fichier après l’encodage. Sans `+faststart`, le lecteur `<video>` doit télécharger presque tout le fichier — ou multiplier les requêtes vers la fin — avant d’afficher la première image.

L’option `-movflags +faststart` déplace l’atome `moov` dès l’octet `0` :

```html
<video controls playsinline preload="metadata" poster="poster.jpg">
  <source src="/media/demo-1080p.mp4" type="video/mp4" />
</video>
```

1. Le navigateur lit les premiers kilo-octets (`moov`) et connaît aussitôt la durée, les dimensions et la table des images clés.
2. Lors de la lecture ou d’un clic sur la barre de progression, le navigateur envoie des requêtes HTTP `Range: bytes=...` auxquelles le serveur mutualisé répond en `206 Partial Content`.
3. Pour des vidéos courtes de 30 à 60 s (ou ré-encodées à 2–4 Mbps), le MP4 faststart reste le plus simple ; au-delà à ~8 Mbps (1 Mo/sec), le HLS statique évite le gaspillage de préchargement.

### Option B : Pack HLS statique (`.m3u8` + segments `.ts`)

Le **HTTP Live Streaming (HLS)** découpe la vidéo en petits segments autonomes (généralement de **4 s, 6 s ou 10 s** au format MPEG-TS `.ts`), référencés par un fichier texte `playlist.m3u8` :

```m3u8
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXT-X-PLAYLIST-TYPE:VOD
#EXTINF:6.000000,
seg_000.ts
#EXTINF:6.000000,
seg_001.ts
#EXT-X-ENDLIST
```

Pourquoi le HLS est idéal sur hébergement mutualisé :

- **Aucun serveur média requis :** Déposez simplement `playlist.m3u8` et les fichiers `seg_*.ts` dans un dossier via FTP/SFTP.
- **Économie de bande passante :** À ~1 Mo/sec, si un visiteur quitte la page après 12 secondes sur une vidéo de 5 minutes (~300 Mo), seuls deux segments de 6 secondes (~12 Mo) auront été transférés au lieu de dizaines de mégaoctets préchargés inutilement.
- **Saut temporel fiable :** Chaque segment démarre sur une **image clé IDR** (`-g 60 -keyint_min 60 -sc_threshold 0 -hls_flags independent_segments`), ce qui permet de sauter à n’importe quelle seconde instantanément.

Pour assurer la lecture sur tous les navigateurs, utilisez le support natif sur Safari et `hls.js` sur Chrome/Firefox/Edge :

```html
<video id="stream-player" controls playsinline preload="metadata"></video>
<script src="https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js"></script>
<script>
  const video = document.getElementById('stream-player');
  const src = '/media/demo/playlist.m3u8';
  if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = src;
  } else if (window.Hls && window.Hls.isSupported()) {
    const hls = new window.Hls();
    hls.loadSource(src);
    hls.attachMedia(video);
  }
</script>
```

## Configuration serveur sur hébergement mutualisé (Apache & Nginx)

La majorité des hébergeurs servent déjà `.mp4` correctement, mais certaines configurations Apache omettent les types MIME HLS ou activent `gzip` sur les médias binaires — ce qui perturbe les requêtes `Range`.

### Apache (`.htaccess`)

Ajoutez ces directives dans le dossier contenant vos vidéos ou dans votre `.htaccess` racine :

```apache
# Types MIME vidéo et HLS
AddType video/mp4 .mp4
AddType video/webm .webm
AddType application/vnd.apple.mpegurl .m3u8
AddType video/mp2t .ts

# Désactiver gzip sur les vidéos déjà compressées (préserve les requêtes Range)
<IfModule mod_env.c>
  SetEnvIfNoCase Request_URI "\.(mp4|webm|ts|m4s)$" no-gzip dont-vary
</IfModule>

# Cache long sur les segments immuables ; cache court sur la playlist
<IfModule mod_headers.c>
  <FilesMatch "\.(mp4|webm|ts)$">
    Header set Cache-Control "public, max-age=2592000, immutable"
  </FilesMatch>
  <FilesMatch "\.m3u8$">
    Header set Cache-Control "public, max-age=60"
  </FilesMatch>
</IfModule>
```

### Nginx (`nginx.conf` / bloc serveur)

```nginx
location ~* \.(mp4|webm)$ {
  add_header Cache-Control "public, max-age=2592000, immutable";
  gzip off;
}

location ~* \.ts$ {
  types { video/mp2t ts; }
  add_header Cache-Control "public, max-age=2592000, immutable";
  gzip off;
}

location ~* \.m3u8$ {
  types { application/vnd.apple.mpegurl m3u8; }
  add_header Cache-Control "public, max-age=60";
}
```

## Bien choisir dans l’Assembleur Vidéo AI Studio

Dans [l’Assembleur Vidéo](/fr/ai-studio/video-builder), le panneau **Options d’export avancées** reste masqué par défaut pour préserver la simplicité et vous permet d’ajuster chaque export :

1. **Par défaut (`MP4 · H.264`, `Ultrafast`, `CRF 23`, `128k`, `Faststart activé`) :** Idéal pour YouTube, LinkedIn et le streaming progressif sur mutualisé. Si vos clips MP4 sont non découpés, au même format et sans fondu/piste audio, la concaténation **stream-copy** s’exécute en quelques secondes sans perte.
2. **Pack HLS pour hébergement mutualisé (`HLS · .zip`, segments de `6s`, `Superfast`) :** Génère une archive ZIP prête à déployer contenant `playlist.m3u8`, `seg_000.ts...` et une page `index.html` prête à l’emploi avec `hls.js`.
3. **WebM haute densité (`WebM · VP9`, `CRF 23` → VP9 `32`) :** Produit des fichiers plus légers via `libvpx-vp9` + `libopus` lorsque l’économie de bande passante prime sur la vitesse d’encodage WASM mono-thread.
4. **Compression MP4 renforcée (`Veryfast` + `Forcer le ré-encodage`) :** Permet de réduire le poids du MP4 ou d’augmenter la finesse visuelle (`CRF 20`) même lorsque vos clips sources seraient éligibles au stream-copy.

## Liens utiles

- [Site officiel FFmpeg](https://ffmpeg.org/) — Projet officiel FFmpeg assurant le transcodage côté navigateur et serveur.
- [Documentation officielle des formats et muxers FFmpeg](https://ffmpeg.org/ffmpeg-formats.html) — Référence officielle pour `-movflags +faststart`, `-f hls`, `hls_time` et les options `libx264` / `libvpx-vp9`.
- [MDN Web Docs — Guide des codecs vidéo web](https://developer.mozilla.org/fr/docs/Web/Media/Formats/Video_codecs) — Matrice officielle de compatibilité navigateurs pour H.264, VP9, HEVC, AV1 et les conteneurs.
- [Spécification officielle Apple HTTP Live Streaming (HLS)](https://developer.apple.com/documentation/http-live-streaming) — Documentation de référence sur les playlists VOD `.m3u8`, l’alignement des images clés et la durée des segments.
- [hls.js sur GitHub (video-dev/hls.js)](https://github.com/video-dev/hls.js) — Lecteur HLS JavaScript open-source pour Chrome, Firefox et Edge via Media Source Extensions.
- [ffmpeg.wasm sur GitHub (ffmpegwasm/ffmpeg.wasm)](https://github.com/ffmpegwasm/ffmpeg.wasm) — Portage WebAssembly de FFmpeg utilisé par l’Assembleur Vidéo dans le navigateur.
- [libvpx sur GitHub (webmproject/libvpx)](https://github.com/webmproject/libvpx) — Dépôt officiel des codecs WebM VP8/VP9.
