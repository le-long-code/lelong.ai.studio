---
id: docker-container-deployment
locale: en
slug: docker-container-deployment
alternateSlug: deploiement-conteneur-docker
title: Full Guide to Docker Container Deployment (Local Compose & Coolify VPS)
description: >-
  End-to-end engineering tutorial covering Next.js standalone Docker builds,
  multi-stage image optimization, local Docker Compose workflows, Coolify VPS
  reverse-proxy routing, health checks, and production security.
category: DevOps & Containers
readTime: 8 min read
updatedAt: December 2026
published: true
tags:
  - Docker
  - Docker Compose
  - Coolify
  - Next.js 15
---

## Why Multi-Stage Standalone Containers Matter

Deploying a Next.js 15 application in production requires balancing fast cold starts, small image size, and strict filesystem isolation. A single-stage Docker build ships TypeScript compilers, ESLint, test runners, and `node_modules` devDependencies into production—often inflating images beyond 1.2 GB and expanding the attack surface.

By pairing `output: 'standalone'` in `next.config.ts` with a **three-stage Alpine `Dockerfile`**, this repository produces a lean, deterministic image:

- **Minimal footprint:** Next.js traces only the runtime JavaScript modules required by `server.js`, trimming image size dramatically.
- **Non-root execution:** The final `runner` stage runs as a dedicated `nextjs` system user (`UID 1001`) instead of `root`.
- **Explicit runtime assets:** Because Next.js standalone tracing only follows JS imports, static assets (`public/`) and Markdown files read dynamically via `node:fs` (`content/`) are copied explicitly into `/app`.
- **Environment parity:** The exact same container image powers local Docker Compose testing and Coolify VPS production deployments.

> **Important:** Never bake `.env` or `.env.local` files into your Docker image. Exclude `.env*` in `.dockerignore` and inject environment variables exclusively at build time (for public URLs) or container runtime.

## Container Build Anatomy (`Dockerfile` & `.dockerignore`)

Before building an image, `.dockerignore` strips local build artifacts (`.next`, `.next-dev`, `node_modules`), Git history, and secret `.env*` files from the Docker build context. This speeds up context uploads and prevents accidental credential leaks inside image layers.

The `Dockerfile` splits responsibilities across three stages:

1. **`deps`**: Installs `libc6-compat` on `node:22-alpine` and installs Node dependencies (`npm ci` when `package-lock.json` exists, or `npm install` otherwise).
2. **`builder`**: Copies `node_modules` and source code, accepts `ARG CANONICAL_SITE_URL` so statically generated SEO routes (`sitemap.xml` and `robots.txt`) embed the right origin, and executes `npm run build`.
3. **`runner`**: Starts from a clean `node:22-alpine` base, creates the `nextjs:nodejs` user, copies `public/`, `content/`, `.next/standalone`, and `.next/static`, exposes port `3000`, and starts `node server.js`.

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

Notice `HOSTNAME=0.0.0.0`. Without it, Next.js standalone `server.js` may bind only to `localhost` inside the container, making it unreachable from the host machine or an upstream reverse proxy.

## Health Checks & Zero-Downtime Readiness

Container orchestrators and reverse proxies need an authoritative signal before routing user traffic to a newly started container. Using `curl` or `wget` in Alpine adds extra packages; instead, the `HEALTHCHECK` leverages Node 22’s built-in `fetch` against `GET /api/health`:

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

Declaring `export const dynamic = 'force-dynamic'` and `Cache-Control: no-store` guarantees the health endpoint always executes on the live Node.js process rather than serving a cached static response.

## Local Deployment with Docker Compose

For local verification in a production-like container, `docker-compose.yml` builds the `Dockerfile`, publishes port `3000` (`APP_PORT`), and reads overrides from an optional `.env` file at the repository root.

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

### Step-by-Step Local Workflow

1. Copy the template environment file (optional if defaults suffice):

```bash
cp .env.example .env
```

2. Update `.env` for local container testing (`ENABLE_CMS="true"` keeps the `/cms` workspace enabled locally):

```env
APP_PORT="3000"
APP_URL="http://localhost:3000"
CANONICAL_SITE_URL="http://localhost:3000"
ENABLE_CMS="true"
```

3. Build and start the container in detached mode, then inspect logs or health status:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f web
```

4. Verify locally at `http://localhost:3000`, `http://localhost:3000/fr`, and `http://localhost:3000/api/health`. When finished, stop the stack with `docker compose down`.

## Production VPS Deployment with Coolify

Deploying a Docker Compose application on a VPS with **Coolify** differs from local Compose in one critical rule: **do not bind host ports (`ports: - "3000:3000"`)**.

On a VPS, Coolify’s reverse proxy (Traefik or Caddy) owns ports `80` and `443` and terminates Let’s Encrypt TLS certificates for all hosted apps. Binding host port `3000` directly causes port collisions across deployments and bypasses HTTPS termination.

Instead, `docker-compose.coolify.yml` uses `expose: ["3000"]` (internal Docker network access only) and locks down editorial routes by default (`ENABLE_CMS: ${ENABLE_CMS:-false}`):

| Setting | Local (`docker-compose.yml`) | Coolify VPS (`docker-compose.coolify.yml`) |
| :--- | :--- | :--- |
| Network exposure | `ports: ["3000:3000"]` | `expose: ["3000"]` (routed via Coolify proxy) |
| Default `CANONICAL_SITE_URL` | `http://localhost:3000` | `https://lelong.ai.studio` (or your domain) |
| Default `ENABLE_CMS` | `"true"` (local editing enabled) | `"false"` (`/cms` returns HTTP `404`) |
| Restart policy | `unless-stopped` | `unless-stopped` |

### Configuring Coolify Step by Step

1. In Coolify, create a **New Resource** backed by your Git repository and choose the **Docker Compose** build pack.
2. Set **Docker Compose Location** to `/docker-compose.coolify.yml`.
3. Under the **`web`** service domains, enter your HTTPS domain (for example `https://yourdomain.com`) targeting container port **`3000`**.
4. In **Environment Variables**, configure your production values:
   - `CANONICAL_SITE_URL=https://yourdomain.com` — mark **Available at Buildtime** so `sitemap.xml` and `robots.txt` bake in your production domain.
   - `APP_URL=https://yourdomain.com`
   - `ENABLE_CMS=false` — ensures `/cms` and `/api/cms/snapshot` return `404` on the public internet.
   - `GMAIL_SMTP_USER`, `GMAIL_SMTP_APP_PASSWORD`, and optional `CONTACT_RECIPIENT_EMAIL` if the `/api/contact` form is enabled.
5. Click **Deploy**. Coolify builds the image, waits for `/api/health` to report healthy, and atomically switches proxy traffic to the new container.

## Post-Deploy Verification & Troubleshooting

After every deployment (local or VPS), run a quick verification pass against the target URL:

```bash
# 1. Container health check
curl -fsS https://yourdomain.com/api/health

# 2. Bilingual SSR routes
curl -I https://yourdomain.com/
curl -I https://yourdomain.com/fr

# 3. CMS lockdown in public production (expect HTTP 404)
curl -I https://yourdomain.com/cms

# 4. SMTP contact readiness
curl -fsS https://yourdomain.com/api/contact
```

### Common Deployment Pitfalls

| Symptom | Root Cause | Fix |
| :--- | :--- | :--- |
| Markdown tutorials or legal pages render empty | `content/` directory was not copied into the `runner` stage of `Dockerfile` | Ensure `COPY --from=builder /app/content ./content` is present in `Dockerfile` |
| `sitemap.xml` points to `localhost` or old domain | `CANONICAL_SITE_URL` was not passed at build time | Enable **Available at Buildtime** for `CANONICAL_SITE_URL` in Coolify and redeploy |
| Coolify deployment fails with port already allocated | Compose file uses `ports: - "3000:3000"` instead of `expose` | Point Coolify to `/docker-compose.coolify.yml` |
| Container stays `unhealthy` or unreachable from proxy | `HOSTNAME` defaults to `127.0.0.1` instead of `0.0.0.0` | Keep `HOSTNAME: 0.0.0.0` and `PORT: 3000` in the `runner` environment |
| `/cms` is still accessible in production | `ENABLE_CMS` is unset or `"true"` | Set `ENABLE_CMS=false` in Coolify environment variables and restart |

## Useful Links

Official websites, container documentation, and GitHub repositories referenced throughout this deployment guide:

| Category | Resource | Link |
| :--- | :--- | :--- |
| Official Website | Docker | [docker.com](https://www.docker.com/) |
| Official Documentation | Docker Multi-Stage Builds | [docs.docker.com — Multi-Stage Builds](https://docs.docker.com/build/building/multi-stage/) |
| Official Documentation | Docker Compose Reference | [docs.docker.com — Compose](https://docs.docker.com/compose/) |
| Official Website | Coolify Self-Hosting Platform | [coolify.io](https://coolify.io/) |
| Official Documentation | Coolify Documentation | [coolify.io/docs](https://coolify.io/docs) |
| Official Documentation | Next.js Self-Hosting & Standalone Output | [nextjs.org — Deploying](https://nextjs.org/docs/app/getting-started/deploying) |
| Official Website | SERVANT — Agent Native Server Templates & Coolify Studio | [servant.ai.studio](https://servant.ai.studio) |
| GitHub Repository | `coollabsio/coolify` | [github.com/coollabsio/coolify](https://github.com/coollabsio/coolify) |
| GitHub Repository | `docker/compose` | [github.com/docker/compose](https://github.com/docker/compose) |
| GitHub Repository | `le-long-code/servant` (Stdlib & Production V1.1 Templates) | [github.com/le-long-code/servant](https://github.com/le-long-code/servant) |
| GitHub Profile | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |

