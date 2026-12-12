---
id: docker-container-deployment
locale: fr
slug: deploiement-conteneur-docker
alternateSlug: docker-container-deployment
title: Guide complet du déploiement Docker (Docker Compose local & VPS Coolify)
description: >-
  Tutoriel complet d’ingénierie : build Docker multi-étapes Next.js standalone,
  optimisation d’image, déploiement local avec Docker Compose, mise en
  production sur VPS via Coolify, healthchecks et sécurité.
category: DevOps & Conteneurs
readTime: 8 min de lecture
updatedAt: Décembre 2026
published: true
tags:
  - Docker
  - Docker Compose
  - Coolify
  - Next.js 15
---

## Pourquoi utiliser un build Docker multi-étapes standalone

Déployer une application Next.js 15 en production exige des démarrages rapides, une image légère et une isolation stricte du système de fichiers. Un `Dockerfile` en une seule étape embarque les compilateurs TypeScript, ESLint, les outils de test et toutes les `devDependencies`, produisant souvent des images de plus de 1,2 Go.

En combinant `output: 'standalone'` dans `next.config.ts` avec un **`Dockerfile` Alpine en trois étapes**, ce dépôt génère un conteneur minimaliste et reproductible :

- **Empreinte réduite :** Next.js ne trace que les modules JavaScript nécessaires à l’exécution de `server.js`.
- **Exécution non-root :** l’étape finale `runner` s’exécute sous l’utilisateur système dédié `nextjs` (`UID 1001`) et non en `root`.
- **Ressources statiques et Markdown explicites :** le mode standalone ne traçant que les imports JS, les dossiers `public/` et `content/` (lus dynamiquement via `node:fs`) sont copiés explicitement dans `/app`.
- **Parité d’environnement :** exactement la même image alimente le test local sous Docker Compose et la production sur VPS Coolify.

> **Important :** n’embarquez jamais de fichier `.env` ou `.env.local` dans l’image Docker. Excluez `.env*` via `.dockerignore` et injectez les variables d’environnement uniquement au build (pour les URL publiques) ou au démarrage du conteneur.

## Anatomie du build (`Dockerfile` & `.dockerignore`)

Avant de lancer le build, `.dockerignore` écarte du contexte Docker les caches locaux (`.next`, `.next-dev`, `node_modules`), l’historique Git et les fichiers `.env*` contenant des secrets. Cela accélère l’envoi du contexte et évite toute fuite de clé dans les couches de l’image.

Le `Dockerfile` sépare le cycle de build en trois étapes :

1. **`deps`** : installe `libc6-compat` sur `node:22-alpine` puis installe les dépendances Node (`npm ci` si `package-lock.json` est présent, sinon `npm install`).
2. **`builder`** : copie `node_modules` et le code source, accepte `ARG CANONICAL_SITE_URL` afin que les routes SEO statiques (`sitemap.xml` et `robots.txt`) utilisent la bonne origine, puis exécute `npm run build`.
3. **`runner`** : repart d’une image propre `node:22-alpine`, crée l’utilisateur `nextjs:nodejs`, copie `public/`, `content/`, `.next/standalone` et `.next/static`, expose le port `3000` et démarre `node server.js`.

```dockerfile
# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi

FROM base AS builder
ARG CANONICAL_SITE_URL=https://lelong.ai.studio
ENV CANONICAL_SITE_URL=${CANONICAL_SITE_URL}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/content ./content
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then((r) => { if (!r.ok) process.exit(1); }).catch(() => process.exit(1));"

CMD ["node", "server.js"]
```

Notez la variable `HOSTNAME=0.0.0.0`. Sans elle, `server.js` peut n’écouter que sur `localhost` à l’intérieur du conteneur, le rendant inaccessible depuis la machine hôte ou le reverse proxy.

## Healthchecks et bascule sans coupure

Les orchestrateurs et reverse proxys ont besoin d’un signal fiable avant de diriger le trafic vers un nouveau conteneur. Plutôt que d’ajouter `curl` ou `wget` dans Alpine, le `HEALTHCHECK` utilise `fetch` intégré à Node 22 sur `GET /api/health` :

```ts
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
```

L’export `dynamic = 'force-dynamic'` associé à `Cache-Control: no-store` garantit que la sonde interroge réellement le serveur Node.js actif à chaque vérification.

## Déploiement local avec Docker Compose

Pour tester localement dans un conteneur identique à la production, `docker-compose.yml` construit le `Dockerfile`, publie le port `3000` (`APP_PORT`) et charge les surcharges depuis un éventuel fichier `.env` à la racine du dépôt.

```yaml
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        CANONICAL_SITE_URL: ${CANONICAL_SITE_URL:-http://localhost:3000}
    ports:
      - "${APP_PORT:-3000}:3000"
    environment:
      NODE_ENV: production
      PORT: 3000
      HOSTNAME: 0.0.0.0
      APP_URL: ${APP_URL:-http://localhost:3000}
      CANONICAL_SITE_URL: ${CANONICAL_SITE_URL:-http://localhost:3000}
      ENABLE_CMS: ${ENABLE_CMS:-true}
    restart: unless-stopped
```

### Procédure locale pas à pas

1. Copiez le modèle d’environnement (facultatif si les valeurs par défaut vous conviennent) :

```bash
cp .env.example .env
```

2. Adaptez `.env` pour le test local (`ENABLE_CMS="true"` permet d’utiliser l’espace d’édition `/cms` en local) :

```env
APP_PORT="3000"
APP_URL="http://localhost:3000"
CANONICAL_SITE_URL="http://localhost:3000"
ENABLE_CMS="true"
```

3. Construisez et démarrez le conteneur en arrière-plan, puis suivez les journaux :

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f web
```

4. Vérifiez l’application sur `http://localhost:3000`, `http://localhost:3000/fr` et `http://localhost:3000/api/health`. Pour arrêter la pile, exécutez `docker compose down`.

## Mise en production sur VPS avec Coolify

Déployer une application Docker Compose sur un VPS avec **Coolify** impose une règle essentielle : **ne publiez pas de port hôte (`ports: - "3000:3000"`)**.

Sur un VPS, le reverse proxy de Coolify (Traefik ou Caddy) gère les ports `80` et `443` et délivre les certificats TLS Let’s Encrypt pour l’ensemble de vos services. Publier directement le port `3000` sur l’hôte provoque des conflits de ports entre déploiements et contourne la terminaison HTTPS.

À la place, `docker-compose.coolify.yml` utilise uniquement `expose: ["3000"]` (réseau Docker interne) et verrouille l’éditeur CMS par défaut (`ENABLE_CMS: ${ENABLE_CMS:-false}`) :

| Paramètre | Local (`docker-compose.yml`) | VPS Coolify (`docker-compose.coolify.yml`) |
| :--- | :--- | :--- |
| Exposition réseau | `ports: ["3000:3000"]` | `expose: ["3000"]` (routé par le proxy Coolify) |
| `CANONICAL_SITE_URL` par défaut | `http://localhost:3000` | `https://lelong.ai.studio` (ou votre domaine) |
| `ENABLE_CMS` par défaut | `"true"` (édition locale active) | `"false"` (`/cms` renvoie HTTP `404`) |
| Redémarrage automatique | `unless-stopped` | `unless-stopped` |

### Configuration dans Coolify étape par étape

1. Dans Coolify, créez une ressource **New Resource** reliée à votre dépôt Git et sélectionnez le build pack **Docker Compose**.
2. Renseignez **Docker Compose Location** avec `/docker-compose.coolify.yml`.
3. Dans les domaines du service **`web`**, saisissez votre domaine HTTPS (par exemple `https://votredomaine.com`) en ciblant le port conteneur **`3000`**.
4. Dans **Environment Variables**, configurez vos variables de production :
   - `CANONICAL_SITE_URL=https://votredomaine.com` — cochez **Available at Buildtime** afin que `sitemap.xml` et `robots.txt` intègrent votre domaine de production dès le build.
   - `APP_URL=https://votredomaine.com`
   - `ENABLE_CMS=false` — garantit que `/cms` et `/api/cms/snapshot` renvoient `404` sur Internet.
   - `GMAIL_SMTP_USER`, `GMAIL_SMTP_APP_PASSWORD` et optionnellement `CONTACT_RECIPIENT_EMAIL` si le formulaire `/api/contact` est activé.
5. Lancez **Deploy**. Coolify construit l’image, attend que `/api/health` passe à `healthy`, puis bascule le trafic sans interruption.

## Vérification post-déploiement & Dépannage

Après chaque mise en ligne (locale ou VPS), exécutez ces contrôles rapides sur l’URL cible :

```bash
# 1. Santé du conteneur
curl -fsS https://votredomaine.com/api/health

# 2. Routes SSR bilingues
curl -I https://votredomaine.com/
curl -I https://votredomaine.com/fr

# 3. Verrouillage du CMS en production publique (HTTP 404 attendu)
curl -I https://votredomaine.com/cms

# 4. État du transport SMTP contact
curl -fsS https://votredomaine.com/api/contact
```

### Incidents fréquents et solutions

| Symptôme | Cause probable | Solution |
| :--- | :--- | :--- |
| Les tutoriels Markdown ou pages légales sont vides | Le dossier `content/` n’a pas été copié dans l’étape `runner` du `Dockerfile` | Vérifiez la présence de `COPY --from=builder /app/content ./content` dans `Dockerfile` |
| `sitemap.xml` pointe vers `localhost` ou un ancien domaine | `CANONICAL_SITE_URL` n’a pas été transmis au build | Activez **Available at Buildtime** sur `CANONICAL_SITE_URL` dans Coolify puis redéployez |
| Erreur Coolify de port déjà utilisé | Le fichier Compose déclare `ports: - "3000:3000"` au lieu de `expose` | Configurez Coolify sur `/docker-compose.coolify.yml` |
| Conteneur `unhealthy` ou inaccessible depuis le proxy | `HOSTNAME` vaut `127.0.0.1` au lieu de `0.0.0.0` | Conservez `HOSTNAME: 0.0.0.0` et `PORT: 3000` dans l’environnement `runner` |
| `/cms` reste accessible en production | `ENABLE_CMS` est absent ou vaut `"true"` | Définissez `ENABLE_CMS=false` dans Coolify et redémarrez le service |

## Liens utiles

Sites officiels, documentations conteneur et dépôts GitHub mentionnés dans ce guide de déploiement :

| Catégorie | Ressource | Lien |
| :--- | :--- | :--- |
| Site officiel | Docker | [docker.com](https://www.docker.com/) |
| Documentation officielle | Builds Docker multi-étapes | [docs.docker.com — Multi-Stage Builds](https://docs.docker.com/build/building/multi-stage/) |
| Documentation officielle | Référence Docker Compose | [docs.docker.com — Compose](https://docs.docker.com/compose/) |
| Site officiel | Plateforme d’auto-hébergement Coolify | [coolify.io](https://coolify.io/) |
| Documentation officielle | Documentation officielle Coolify | [coolify.io/docs](https://coolify.io/docs) |
| Documentation officielle | Next.js Self-Hosting & Standalone | [nextjs.org — Deploying](https://nextjs.org/docs/app/getting-started/deploying) |
| Site officiel | SERVANT — Templates Serveurs & Studio Coolify | [servant.ai.studio](https://servant.ai.studio) |
| Dépôt GitHub | `coollabsio/coolify` | [github.com/coollabsio/coolify](https://github.com/coollabsio/coolify) |
| Dépôt GitHub | `docker/compose` | [github.com/docker/compose](https://github.com/docker/compose) |
| Dépôt GitHub | `le-long-code/servant` (Templates Stdlib & Production V1.1) | [github.com/le-long-code/servant](https://github.com/le-long-code/servant) |
| Profil GitHub | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |

