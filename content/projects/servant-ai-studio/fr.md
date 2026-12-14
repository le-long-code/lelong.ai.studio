---
id: servant-ai-studio
locale: fr
slug: servant-ai-studio
alternateSlug: servant-ai-studio
title: SERVANT — SERvers for Agent Native Teams
subtitle: >-
  Modèles de serveurs multi-langages (Stdlib V1 & Production V1.1), générateur
  Coolify docker-compose et studio de benchmark pour Node.js, Python, Go et PHP
category: ai-studio
categoryLabel: AI Studio
year: "2026"
role: Créateur & Architecte Systèmes Principal
clientOrContext: servant.ai.studio · Infrastructure Open Source Agent-Native
thumbnail: /images/projects/servant-ai-studio-live.png
thumbnailAlt: >-
  Capture en direct de servant.ai.studio comparant Node.js 26, Python 3.15, Go 1.27 et PHP 8.6
  en variantes Stdlib et Production avec mesures du Benchmark Lab et code server.mjs
sceneSetting: indoor
diagramId: servant-ai-studio
mediaCaption: Capture en direct de servant.ai.studio · Modèles multi-runtimes, Benchmark Lab et Coolify Compose
summary: >-
  Création de servant.ai.studio (github.com/le-long-code/servant), un atelier
  open source permettant aux équipes et agents IA de générer, benchmarker et
  déployer des API JSON minimalistes sur Coolify et architectures serverless.
stack:
  - Next.js
  - TypeScript
  - Node.js 26
  - Python 3.15
  - Go 1.27
  - PHP 8.6
  - Docker
  - Coolify
architecture:
  - >-
    Quatre modèles Stdlib LTS sans dépendance (Node.js 26 node:http, Python 3.15
    ThreadingHTTPServer, Go 1.27 net/http sur Alpine, PHP 8.6 CLI) et cinq
    variantes Production (Fastify 5, FastAPI + Uvicorn, Go Fiber v2,
    FrankenPHP en mode worker, PHP-FPM + Nginx).
  - >-
    Contrat API JSON standardisé sur les 9 variantes (GET / retournant statut,
    runtime et horodatage ISO 8601 ; GET /health pour les sondes Coolify
    Traefik/Caddy).
  - >-
    Studio de benchmark hybride dans l’application Next.js (sondes locales sur
    l’hôte + références calibrées) couplé au script ./scripts/benchmark.sh pour
    les mesures Docker complètes.
  - >-
    Stacks Docker Compose prêtes pour Coolify v4+ utilisant expose: ["3000"]
    sans collision de ports hôtes et garde-fous RAM explicites (32M à 256M)
    avec estimateur de coûts VPS.
decisions:
  - title: Comparer directement les bases Stdlib V1 aux frameworks Production V1.1
    rationale: >-
      Mettre face à face des serveurs sans dépendance et Fastify, FastAPI, Fiber
      ou FrankenPHP permet de quantifier le coût réel en mémoire, taille
      d’image et débit avant d’ajouter des briques.
  - title: Adopter une architecture Sonde Hôte Hybride + référence conteneur calibrée
    rationale: >-
      Les environnements managés interdisent Docker-in-Docker privilégié ;
      exécuter de vraies mesures locales tout en fournissant
      scripts/benchmark.sh évite tout coût ou faille DinD.
  - title: 'Imposer expose: ["3000"] et des limites mémoire strictes pour Coolify'
    rationale: >-
      Éviter les conflits de ports et borner chaque conteneur (32 Mo pour Go
      net/http, 128 Mo pour FrankenPHP) permet d’héberger sereinement des
      dizaines de micro-API sur un seul VPS à 4,50–5 €/mois.
metrics:
  - label: Modèles de serveurs
    value: 9 variantes
  - label: Go Stdlib RSS · Image
    value: 7,4 Mo · 15,2 Mo
  - label: Débit max Go Fiber
    value: 78 000 req/s
  - label: Plateforme en ligne
    value: servant.ai.studio
liveUrl: https://servant.ai.studio
githubUrl: https://github.com/le-long-code/servant
published: true
---

## 01. Contexte & vue d’ensemble

Les équipes travaillant avec des agents IA déploient fréquemment de petits microservices, récepteurs de webhooks et backends d’outils dans plusieurs langages — mais les kits de démarrage embarquent souvent des frameworks lourds sans mesurer l’empreinte mémoire ni le coût VPS. **SERVANT** (*SERvers for Agent Native Teams*) réunit 4 modèles Stdlib LTS sans dépendance (V1) et 5 variantes Production (V1.1) derrière un contrat API JSON unifié, un studio Coolify Compose et un laboratoire de benchmarks.

## 02. Problématique adressée

Choisir entre Node.js, Python, Go et PHP — ou entre bibliothèque standard et frameworks comme Fastify, FastAPI, Fiber, FrankenPHP et PHP-FPM + Nginx — repose souvent sur l’intuition faute de mesures reproductibles sur la RAM RSS, la taille d’image, la latence et la densité sur VPS Coolify.

### Matrice des runtimes & garde-fous mémoire

| Runtime | V1 Stdlib (Zéro dépendance) | Variante Production V1.1 | Limites RAM Coolify |
| :--- | :--- | :--- | :--- |
| **Go 1.27** | `net/http` (`alpine:3.25`) | `Fiber v2` | `32 Mo` / `48 Mo` |
| **PHP 8.6** | `php -S` (`php:8.6-cli-alpine`) | `FrankenPHP` · `PHP-FPM + Nginx` | `64 Mo` / `128 Mo` / `160 Mo` |
| **Node.js 26 LTS** | `node:http` (`node:26-alpine`) | `Fastify 5` | `128 Mo` / `192 Mo` |
| **Python 3.15** | `ThreadingHTTPServer` | `FastAPI + Uvicorn` | `128 Mo` / `256 Mo` |

### Benchmark Lab & Sorties Live des Conteneurs

Mesures relevées sur [servant.ai.studio](https://servant.ai.studio) sur les 9 variantes Stdlib V1 et Production V1.1 :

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

Exemple de réponse JSON unifiée (`GET /` sur `templates/node/server.mjs`, `11 LOC · 461 B`) et commande de benchmark Docker :

```json
{
  "service": "servant",
  "runtime": "node-26-lts",
  "status": "ok",
  "timestamp": "2026-12-12T14:00:00.000Z"
}
```

```bash
VARIANT=all REQUESTS=200 ./scripts/benchmark.sh
```

Vous souhaitez associer une application Agents IA Next.js à un microservice SERVANT sur Coolify ? Consultez le tutoriel : [Coupler des Agents IA à un backend SERVANT sur Coolify](/tutoriels/backend-agent-servant-coolify).
