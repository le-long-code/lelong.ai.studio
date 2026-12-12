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
thumbnail: /images/projects/servant-ai-studio.svg
thumbnailAlt: >-
  Aperçu de SERVANT comparant Node.js 26, Python 3.15, Go 1.27 et PHP 8.6 en
  variantes Stdlib et Production avec contrat JSON /health unifié et
  déploiement Coolify Docker Compose
sceneSetting: indoor
diagramId: servant-ai-studio
mediaCaption: SERVANT Studio · Templates serveurs multi-runtimes, benchmarks et Coolify Compose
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
  - label: Limite RAM Go Stdlib
    value: 32 Mo
  - label: Licence
    value: MIT Open Source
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
