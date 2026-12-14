---
id: agent-backend-servant-coolify
locale: fr
slug: backend-agent-servant-coolify
alternateSlug: agent-backend-servant-coolify
title: 'Coupler des Agents IA à un backend SERVANT minimaliste sur Coolify'
description: >-
  Guide d’architecture pratique pour connecter une interface Agents IA Next.js
  conçue dans Google AI Studio à des microservices SERVANT légers (Go, Node.js,
  Python ou PHP) déployés sur VPS Coolify avec limites mémoire mesurées.
category: Architecture IA & DevOps
readTime: 8 min de lecture
updatedAt: Décembre 2026
published: true
tags:
  - SERVANT
  - Agents IA
  - Coolify
  - Docker Compose
  - Google AI Studio
---

## Pourquoi coupler un frontend Agents IA à des serveurs SERVANT minimalistes ?

Lorsqu’une équipe construit une application agentique dans Google AI Studio (Next.js App Router + `@google/genai`), l’interface et l’orchestration LLM s’épanouissent dans Next.js — mais les agents ont vite besoin de microservices annexes pour recevoir des webhooks, exécuter des outils isolés, générer des documents ou exposer des endpoints rapides.

Déployer un framework complet pour chaque petit service d’outil gaspille de la RAM et augmente inutilement la facture VPS. **[SERVANT](https://servant.ai.studio)** (*SERvers for Agent Native Teams*, [`github.com/le-long-code/servant`](https://github.com/le-long-code/servant)) fournit **4 bases Stdlib LTS sans dépendance (V1)** et **5 variantes Production (V1.1)** réunies derrière un contrat JSON strict et des configurations Docker Compose prêtes pour Coolify.

```text
Navigateur utilisateur ──► App Next.js AI Studio (port 3000)
                                 │
                                 ▼  Route Handler serveur (réseau Docker privé)
                         Microservice outil SERVANT (expose: ["3000"])
                           ├─ Go net/http (7,4 Mo RSS · image 15,2 Mo)
                           ├─ Go Fiber v2 (12,8 Mo RSS · 78 000 req/s)
                           └─ Node 26 / Fastify 5 / FrankenPHP / FastAPI
```

> **Règle de sécurité :** gardez `GEMINI_API_KEY` et tout jeton interne `SERVANT_INTERNAL_TOKEN` strictement côté serveur (Route Handlers `/api/*` ou réseau interne Coolify) — ne les exposez jamais via `NEXT_PUBLIC_*`.

## 1. Choisir le bon runtime grâce au Benchmark Lab SERVANT

Les mesures extraites de [servant.ai.studio](https://servant.ai.studio) montrent concrètement l’économie de mémoire et de capacité offerte par chaque variante sur un VPS Coolify à 4,50–5 €/mois :

| Runtime & Variante | Code | Cold · p50 | Req/sec | RSS · Image | Limite Coolify |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Go · net/http** *(Stdlib)* | `27 LOC` | `14 ms · 0.16 ms` | `46 500` | `7,4 Mo · 15,2 Mo` | `32M / 0.25 CPU` |
| **Go · Fiber v2** *(Prod)* | `25 LOC` | `18 ms · 0.11 ms` | `78 000` | `12,8 Mo · 21,4 Mo` | `48M / 0.50 CPU` |
| **PHP · php -S** *(Stdlib)* | `8 LOC` | `41 ms · 0.78 ms` | `4 100` | `16,4 Mo · 88 Mo` | `64M / 0.50 CPU` |
| **Python · Stdlib** | `19 LOC` | `92 ms · 1.48 ms` | `3 200` | `24,8 Mo · 124 Mo` | `128M / 0.50 CPU` |
| **Node · node:http** *(Stdlib)* | `11 LOC` | `68 ms · 0.42 ms` | `18 400` | `34,2 Mo · 135 Mo` | `128M / 0.50 CPU` |
| **PHP · FrankenPHP** *(Prod)* | `18 LOC` | `74 ms · 0.34 ms` | `22 400` | `38,4 Mo · 138 Mo` | `128M / 0.50 CPU` |
| **PHP-FPM + Nginx** *(Prod)* | `8 LOC` | `145 ms · 0.62 ms` | `11 800` | `44,6 Mo · 141 Mo` | `160M / 0.75 CPU` |
| **Node · Fastify 5** *(Prod)* | `14 LOC` | `118 ms · 0.28 ms` | `34 200` | `48,6 Mo · 152 Mo` | `192M / 0.75 CPU` |
| **Python · FastAPI** *(Prod)* | `14 LOC` | `310 ms · 0.58 ms` | `16 800` | `64,2 Mo · 172 Mo` | `256M / 0.75 CPU` |

### Matrice rapide pour équipes IA

- **Go (`net/http` ou `Fiber v2`)** : choix par défaut pour collecteurs de webhooks, passerelles d’API et routeurs d’outils à forte concurrence où `7,4–12,8 Mo` de RAM RSS permettent de faire tourner plus de 20 micro-services sur un petit VPS.
- **Node.js 26 (`node:http` ou `Fastify 5`)** : pertinent pour partager des schémas Zod ou types TypeScript avec une application Next.js AI Studio (`11 LOC · 461 B` en Stdlib pure).
- **Python 3.15 (`FastAPI + Uvicorn`)** : réservez le budget `256M` aux workers qui exploitent réellement OpenCV, des embeddings RAG ou des bibliothèques scientifiques Python.
- **PHP 8.6 (`FrankenPHP`)** : modèle worker monoconteneur fluide (`38,4 Mo` RSS, `22 400 req/s`) pour raccorder des briques métier Laravel ou Symfony à des agents IA.

## 2. Le contrat unifié (`GET /` & `GET /health`)

Les 9 modèles SERVANT partagent exactement les mêmes routes d’état (`templates/node/server.mjs` tient en 11 lignes de `node:http` pur sans la moindre dépendance npm) :

```js
import { createServer } from 'node:http';

const port = Number(process.env.PORT || 3000);
const payload = (path) => JSON.stringify(
  path === '/health'
    ? { status: 'healthy', runtime: 'node-26-lts' }
    : { service: 'servant', runtime: 'node-26-lts', status: 'ok', timestamp: new Date().toISOString() }
);

createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(payload(req.url));
}).listen(port, '0.0.0.0');
```

Un appel sur `GET /` renvoie une télémétrie déterministe exploitable par Coolify ou par un agent vérifiant ses outils :

```json
{
  "service": "servant",
  "runtime": "node-26-lts",
  "status": "ok",
  "timestamp": "2026-12-12T14:00:00.000Z"
}
```

## 3. Appeler un serveur SERVANT depuis Next.js en toute sécurité

Dans votre application Next.js App Router, interrogez votre conteneur SERVANT exclusivement depuis un Route Handler côté serveur (`app/api/agent-tool/route.ts`) via une URL privée injectée au démarrage (`SERVANT_TOOL_URL=http://servant-tool:3000`) :

```ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { taskId } = await request.json();
  if (typeof taskId !== 'string' || !taskId.trim()) {
    return NextResponse.json({ error: 'Identifiant taskId invalide' }, { status: 400 });
  }

  const baseUrl = process.env.SERVANT_TOOL_URL || 'http://127.0.0.1:3000';
  const upstream = await fetch(`${baseUrl}/health`, {
    headers: { 'x-servant-token': process.env.SERVANT_INTERNAL_TOKEN ?? '' },
    cache: 'no-store',
  });

  if (!upstream.ok) {
    return NextResponse.json({ error: 'Service outil indisponible' }, { status: 502 });
  }

  const telemetry = await upstream.json();
  return NextResponse.json({ taskId, backend: telemetry });
}
```

## 4. Stack Docker Compose multi-services pour Coolify v4+

Pour déployer conjointement votre interface Agents IA Next.js et un sidecar Go Fiber SERVANT sur Coolify, appliquez ces deux règles clés :

1. Utilisez `expose: ["3000"]` au lieu de `ports: ["3000:3000"]` afin que Traefik/Caddy gère le TLS sans conflit de port hôte.
2. Déclarez toujours `deploy.resources.limits.memory` selon le profil mesuré dans le Benchmark Lab (`48M` pour Go Fiber, `192M` pour Fastify, `256M` pour FastAPI) :

```yaml
services:
  ai-agent-web:
    build:
      context: .
      dockerfile: Dockerfile
    expose:
      - "3000"
    environment:
      NODE_ENV: production
      GEMINI_API_KEY: ${GEMINI_API_KEY}
      SERVANT_TOOL_URL: http://servant-tool:3000
      SERVANT_INTERNAL_TOKEN: ${SERVANT_INTERNAL_TOKEN}
    depends_on:
      servant-tool:
        condition: service_healthy
    restart: unless-stopped

  servant-tool:
    image: ghcr.io/le-long-code/servant-go-fiber:latest
    expose:
      - "3000"
    environment:
      PORT: "3000"
      SERVANT_INTERNAL_TOKEN: ${SERVANT_INTERNAL_TOKEN}
    healthcheck:
      test: ["CMD-SHELL", "wget -q -O- http://127.0.0.1:3000/health | grep -q healthy"]
      interval: 15s
      timeout: 3s
      retries: 3
    deploy:
      resources:
        limits:
          memory: 48M
          cpus: "0.50"
    restart: unless-stopped
```

## 5. Reproduire les benchmarks en local avant déploiement

Clonez le dépôt SERVANT et mesurez taille d’image Docker, démarrage à froid et latence p50 sur votre machine avant de figer vos budgets mémoire :

```bash
git clone https://github.com/le-long-code/servant.git
cd servant
VARIANT=all REQUESTS=200 ./scripts/benchmark.sh
```

Vous souhaitez aller plus loin dans la conception et le déploiement d’agents IA en production ? Découvrez les parcours sur [formations.ai.studio](https://formations.ai.studio) ou parcourez l’[étude de cas SERVANT](/fr/projets/servant-ai-studio).

## Liens utiles

Atelier SERVANT en ligne, étude de cas détaillée, ressources de formation et documentation Coolify :

| Catégorie | Ressource | Lien |
| :--- | :--- | :--- |
| Atelier en ligne | SERVANT Studio & Benchmark Lab | [servant.ai.studio](https://servant.ai.studio) |
| Dépôt GitHub | Modèles SERVANT & scripts de benchmark | [github.com/le-long-code/servant](https://github.com/le-long-code/servant) |
| Étude de cas | Architecture détaillée SERVANT (ce site) | [/fr/projets/servant-ai-studio](/fr/projets/servant-ai-studio) |
| Plateforme Bootcamps | Formations & modules Agents IA | [formations.ai.studio](https://formations.ai.studio) |
| Réseau Freelances | Ingénieurs Google AI Studio F.R.A.I.S.E | [fraise.ai.studio](https://fraise.ai.studio) |
| Documentation officielle | Déploiement Docker Compose sur Coolify | [coolify.io/docs](https://coolify.io/docs) |
| Documentation officielle | Référence Route Handlers Next.js | [nextjs.org/docs](https://nextjs.org/docs/app/building-your-application/routing/route-handlers) |
| Profil GitHub | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |
