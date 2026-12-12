---
id: servant-ai-studio
locale: en
slug: servant-ai-studio
alternateSlug: servant-ai-studio
title: SERVANT — SERvers for Agent Native Teams
subtitle: >-
  Multi-language server templates (Stdlib V1 & Production V1.1), Coolify
  docker-compose generator, and runtime benchmark studio for Node.js, Python,
  Go, and PHP
category: ai-studio
categoryLabel: AI Studio
year: "2026"
role: Creator & Principal Systems Architect
clientOrContext: servant.ai.studio · Open-Source Agent-Native Infrastructure
thumbnail: /images/projects/servant-ai-studio.svg
thumbnailAlt: >-
  SERVANT studio preview comparing Node.js 26, Python 3.15, Go 1.27, and PHP 8.6
  Stdlib and Production templates with unified /health JSON contracts and
  Coolify Docker Compose deployment
sceneSetting: indoor
diagramId: servant-ai-studio
mediaCaption: SERVANT Studio · Multi-runtime server templates, host benchmarks, and Coolify Compose
summary: >-
  Built servant.ai.studio (github.com/le-long-code/servant), an open-source
  workbench helping engineering teams and AI agents scaffold, benchmark, and
  deploy ultra-minimal JSON API servers across Coolify and serverless tiers.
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
    Four zero-dependency Stdlib LTS templates (Node.js 26 node:http, Python 3.15
    ThreadingHTTPServer, Go 1.27 net/http on Alpine, PHP 8.6 CLI) alongside five
    Production variants (Fastify 5, FastAPI + Uvicorn, Go Fiber v2, FrankenPHP
    worker mode, PHP-FPM + Nginx sidecar).
  - >-
    Standardized JSON API contract across all nine templates (GET / returning
    status, runtime, and ISO 8601 timestamp; GET /health for Coolify
    Traefik/Caddy probes).
  - >-
    Hybrid host probe and calibrated benchmark studio inside the Next.js app
    paired with ./scripts/benchmark.sh for local Docker image footprint and load
    testing.
  - >-
    Coolify v4+ Docker Compose stacks (docker-compose.coolify.yml and
    per-variant files) using expose: ["3000"] instead of host port bindings
    and strict deploy.resources.limits RAM caps (32M–256M) with monthly VPS
    cost modeling.
decisions:
  - title: Compare V1 Stdlib baselines directly against V1.1 Production frameworks
    rationale: >-
      Putting zero-dependency stdlib servers side-by-side with Fastify, FastAPI,
      Fiber, and FrankenPHP lets teams measure exact RAM, cold-start, and
      throughput trade-offs before adding dependencies.
  - title: Use a Hybrid Host Probe + calibrated container reference in the web studio
    rationale: >-
      Cloud sandboxes and PaaS containers prohibit privileged Docker-in-Docker;
      executing real local runtime probes where available and pairing with
      scripts/benchmark.sh delivers authentic telemetry with $0 extra infra.
  - title: 'Enforce Coolify expose: ["3000"] and explicit RAM guardrails'
    rationale: >-
      Avoiding host port collisions and capping containers (e.g., 32M for Go
      net/http, 128M for FrankenPHP) lets teams pack dozens of isolated agent
      APIs onto a single $4.50–$5/mo Coolify VPS safely.
metrics:
  - label: Server Templates
    value: 9 Variants
  - label: Go Stdlib RAM Cap
    value: 32 MB
  - label: License
    value: MIT Open Source
  - label: Live Platform
    value: servant.ai.studio
liveUrl: https://servant.ai.studio
githubUrl: https://github.com/le-long-code/servant
published: true
---

## 01. Overview

Agent-native engineering teams frequently spin up lightweight microservices, webhook listeners, and tool backends across multiple languages—yet most starter kits pull in heavy frameworks by default without quantifying memory or VPS cost trade-offs. **SERVANT** (*SERvers for Agent Native Teams*) pairs 4 zero-dependency Stdlib LTS templates (V1) with 5 Production framework and SAPI variants (V1.1) behind one standardized JSON API contract, interactive Coolify Compose studio, and container benchmark lab.

## 02. The Problem

Choosing between Node.js, Python, Go, and PHP—or between bare stdlib HTTP servers and production frameworks like Fastify, FastAPI, Fiber, FrankenPHP, and PHP-FPM + Nginx—often relies on guesswork rather than reproducible RSS memory, image size, latency, and Coolify VPS capacity metrics.

### Runtime & Resource Guardrails Matrix

| Runtime | V1 Stdlib (Zero-Deps) | V1.1 Production Variant | Coolify RAM Caps |
| :--- | :--- | :--- | :--- |
| **Go 1.27** | `net/http` (`alpine:3.25`) | `Fiber v2` | `32M` / `48M` |
| **PHP 8.6** | `php -S` (`php:8.6-cli-alpine`) | `FrankenPHP` · `PHP-FPM + Nginx` | `64M` / `128M` / `160M` |
| **Node.js 26 LTS** | `node:http` (`node:26-alpine`) | `Fastify 5` | `128M` / `192M` |
| **Python 3.15** | `ThreadingHTTPServer` | `FastAPI + Uvicorn` | `128M` / `256M` |
