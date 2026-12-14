---
id: agent-backend-servant-coolify
locale: en
slug: agent-backend-servant-coolify
alternateSlug: backend-agent-servant-coolify
title: 'Pairing AI Agents with Minimal SERVANT Backends on Coolify'
description: >-
  Architectural playbook for connecting a Next.js AI Agent frontend built in
  Google AI Studio to lightweight SERVANT Go, Node.js, Python, or PHP tool
  microservices on a Coolify VPS with verified memory limits and benchmarks.
category: AI Architecture & DevOps
readTime: 8 min read
updatedAt: December 2026
published: true
tags:
  - SERVANT
  - AI Agents
  - Coolify
  - Docker Compose
  - Google AI Studio
---

## Why Pair AI Agent Frontends with Minimal SERVANT Servers?

When teams build agentic web applications in Google AI Studio (Next.js App Router + `@google/genai`), the UI and LLM orchestration route handlers thrive in Next.js—but agents rapidly need sidecar microservices for webhook ingestion, sandboxed tool execution, PDF/document workers, or high-frequency health-checked endpoints.

Pulling a full framework stack for every tiny agent tool server wastes RAM and inflates Coolify VPS costs. **[SERVANT](https://servant.ai.studio)** (*SERvers for Agent Native Teams*, [`github.com/le-long-code/servant`](https://github.com/le-long-code/servant)) provides **4 zero-dependency Stdlib LTS baselines (V1)** and **5 Production variants (V1.1)** sharing one strict JSON API contract and ready-made Coolify Docker Compose guardrails.

```text
User Browser ──► Next.js AI Studio App (port 3000)
                       │
                       ▼  Server-side Route Handler (private Docker network)
               SERVANT Tool Endpoint (expose: ["3000"])
                 ├─ Go net/http (7.4 MB RSS · 15.2 MB image)
                 ├─ Go Fiber v2 (12.8 MB RSS · 78,000 req/s)
                 └─ Node 26 / Fastify 5 / FrankenPHP / FastAPI
```

> **Security Rule:** Keep `GEMINI_API_KEY` and any internal `SERVANT_SHARED_TOKEN` strictly on the server inside Next.js Route Handlers (`/api/*`) or private Coolify internal networks—never expose backend secrets via `NEXT_PUBLIC_*`.

## 1. Choosing the Right Runtime from SERVANT Benchmark Lab

Measurements captured from [servant.ai.studio](https://servant.ai.studio) highlight how much headroom choosing a zero-dependency Stdlib or lean Production variant saves on a single $4.50–$5/mo Coolify VPS:

| Runtime & Variant | Code | Cold · p50 | Req/sec | RSS · Image | Coolify Cap |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Go · net/http** *(Stdlib)* | `27 LOC` | `14 ms · 0.16 ms` | `46,500` | `7.4 MB · 15.2 MB` | `32M / 0.25 CPU` |
| **Go · Fiber v2** *(Prod)* | `25 LOC` | `18 ms · 0.11 ms` | `78,000` | `12.8 MB · 21.4 MB` | `48M / 0.50 CPU` |
| **PHP · php -S** *(Stdlib)* | `8 LOC` | `41 ms · 0.78 ms` | `4,100` | `16.4 MB · 88 MB` | `64M / 0.50 CPU` |
| **Python · Stdlib** | `19 LOC` | `92 ms · 1.48 ms` | `3,200` | `24.8 MB · 124 MB` | `128M / 0.50 CPU` |
| **Node · node:http** *(Stdlib)* | `11 LOC` | `68 ms · 0.42 ms` | `18,400` | `34.2 MB · 135 MB` | `128M / 0.50 CPU` |
| **PHP · FrankenPHP** *(Prod)* | `18 LOC` | `74 ms · 0.34 ms` | `22,400` | `38.4 MB · 138 MB` | `128M / 0.50 CPU` |
| **PHP-FPM + Nginx** *(Prod)* | `8 LOC` | `145 ms · 0.62 ms` | `11,800` | `44.6 MB · 141 MB` | `160M / 0.75 CPU` |
| **Node · Fastify 5** *(Prod)* | `14 LOC` | `118 ms · 0.28 ms` | `34,200` | `48.6 MB · 152 MB` | `192M / 0.75 CPU` |
| **Python · FastAPI** *(Prod)* | `14 LOC` | `310 ms · 0.58 ms` | `16,800` | `64.2 MB · 172 MB` | `256M / 0.75 CPU` |

### Quick Selection Matrix for AI Teams

- **Go (`net/http` or `Fiber v2`)**: Best default for webhook collectors, rate-limited API gateways, and high-concurrency tool routers where `7.4–12.8 MB` RSS lets you run 20+ isolated agent tools on a small VPS.
- **Node.js 26 (`node:http` or `Fastify 5`)**: Ideal when sharing Zod schemas or TypeScript contracts directly with a Next.js AI Studio codebase (`11 LOC · 461 B` stdlib entrypoint).
- **Python 3.15 (`FastAPI + Uvicorn`)**: Reserve the `256M` budget strictly for endpoints wrapping OpenCV, RAG vector embeddings, or scientific Python libraries.
- **PHP 8.6 (`FrankenPHP`)**: Clean 1-container worker model (`38.4 MB` RSS, `22,400 req/s`) when integrating existing Laravel/Symfony domain logic with modern AI agents.

## 2. The Unified Contract (`GET /` & `GET /health`)

Every SERVANT template shares the exact same health and telemetry payload (`templates/node/server.mjs` is only 11 lines of pure Node `node:http` with zero dependencies):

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

Probing `GET /` returns deterministic telemetry ready for Coolify health checks or agent tool-status discovery:

```json
{
  "service": "servant",
  "runtime": "node-26-lts",
  "status": "ok",
  "timestamp": "2026-12-12T14:00:00.000Z"
}
```

## 3. Calling a SERVANT Tool Server Safely from Next.js

In your Next.js App Router frontend, call your SERVANT container strictly from a server-side Route Handler (`app/api/agent-tool/route.ts`) using an internal service URL injected at runtime (`SERVANT_TOOL_URL=http://servant-tool:3000`):

```ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { taskId } = await request.json();
  if (typeof taskId !== 'string' || !taskId.trim()) {
    return NextResponse.json({ error: 'Invalid taskId' }, { status: 400 });
  }

  const baseUrl = process.env.SERVANT_TOOL_URL || 'http://127.0.0.1:3000';
  const upstream = await fetch(`${baseUrl}/health`, {
    headers: { 'x-servant-token': process.env.SERVANT_INTERNAL_TOKEN ?? '' },
    cache: 'no-store',
  });

  if (!upstream.ok) {
    return NextResponse.json({ error: 'Tool backend unavailable' }, { status: 502 });
  }

  const telemetry = await upstream.json();
  return NextResponse.json({ taskId, backend: telemetry });
}
```

## 4. Coolify v4+ Multi-Service Docker Compose Stack

When deploying both your Next.js AI Agent UI and a Go Fiber SERVANT sidecar together on Coolify, follow two mandatory rules:

1. Use `expose: ["3000"]` instead of `ports: ["3000:3000"]` so Coolify's Traefik/Caddy proxy routes TLS traffic without host port collisions.
2. Always declare `deploy.resources.limits.memory` matching SERVANT's Benchmark Lab tier (`48M` for Go Fiber, `192M` for Fastify, `256M` for FastAPI):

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

## 5. Reproducing Benchmarks Locally Before Deploying

Clone the SERVANT repository and benchmark every runtime image size, cold start, and p50 latency locally with one command before picking your service footprint:

```bash
git clone https://github.com/le-long-code/servant.git
cd servant
VARIANT=all REQUESTS=200 ./scripts/benchmark.sh
```

Want hands-on guidance building and shipping agent architectures like this? Explore the bootcamp tracks at [formations.ai.studio](https://formations.ai.studio) or inspect the [SERVANT case study](/projects/servant-ai-studio).

## Useful Links

Official SERVANT workbench, case study, bootcamp resources, and Coolify documentation:

| Category | Resource | Link |
| :--- | :--- | :--- |
| Live Workbench | SERVANT Studio & Benchmark Lab | [servant.ai.studio](https://servant.ai.studio) |
| GitHub Repository | SERVANT Templates & Benchmark Scripts | [github.com/le-long-code/servant](https://github.com/le-long-code/servant) |
| Case Study | SERVANT Architecture Breakdown (this site) | [/projects/servant-ai-studio](/projects/servant-ai-studio) |
| Coaching Platform | AI Agents Bootcamps & Modules | [formations.ai.studio](https://formations.ai.studio) |
| Freelance Network | F.R.A.I.S.E AI Studio Engineers | [fraise.ai.studio](https://fraise.ai.studio) |
| Official Documentation | Coolify Docker Compose Deployment | [coolify.io/docs](https://coolify.io/docs) |
| Official Documentation | Next.js Route Handlers Reference | [nextjs.org/docs](https://nextjs.org/docs/app/building-your-application/routing/route-handlers) |
| GitHub Profile | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |
