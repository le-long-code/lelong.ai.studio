# Docker & Coolify VPS Deployment Guide

This guide covers running the application locally with **Docker Compose** (`docker-compose.yml`) and deploying it to a VPS with **Coolify** as a Docker Compose application (`docker-compose.coolify.yml`).

---

## Architecture Overview

- **`Dockerfile`**: Multi-stage Node 22 Alpine build using Next.js `output: 'standalone'`, copying `public/`, `content/` (Markdown CMS files), `.next/standalone`, and `.next/static` into a minimal non-root `nextjs` container listening on port `3000`.
- **`/api/health`**: Dynamic health check endpoint (`GET /api/health`) returning `{ ok: true, status: 'healthy' }` for container orchestrators and Coolify.
- **`docker-compose.yml`**: Local Docker Compose setup exposing host port `3000` (`APP_PORT`), defaulting `CANONICAL_SITE_URL` to `http://localhost:3000` and `ENABLE_CMS` to `true`.
- **`docker-compose.coolify.yml`**: Coolify VPS setup using internal `expose: ["3000"]` (no host `ports:` binding so Coolify's reverse proxy handles TLS and domain routing cleanly) and defaulting `ENABLE_CMS` to `false`.

---

## 1. Local Deployment with Docker Compose

### Step 1 — Create `.env` (Optional)

Docker Compose automatically interpolates variables from a `.env` file in the repository root. If omitted, safe local defaults are used.

```bash
cp .env.example .env
```

Edit `.env` as needed for local testing:

```env
APP_PORT="3000"
APP_URL="http://localhost:3000"
CANONICAL_SITE_URL="http://localhost:3000"
ENABLE_CMS="true"

# Optional: test the contact form locally
GMAIL_SMTP_USER=""
GMAIL_SMTP_APP_PASSWORD=""
CONTACT_RECIPIENT_EMAIL=""
```

### Step 2 — Build & Start

```bash
docker compose up -d --build
```

### Step 3 — Verify Locally

- Portfolio (EN / FR): [http://localhost:3000](http://localhost:3000) and [http://localhost:3000/fr](http://localhost:3000/fr)
- Health check: `curl -fsS http://localhost:3000/api/health`
- CMS workspace (when `ENABLE_CMS="true"`): [http://localhost:3000/cms](http://localhost:3000/cms)

### Useful Local Commands

```bash
# View container logs
docker compose logs -f web

# Rebuild after code or content/ changes
docker compose up -d --build

# Stop and remove containers
docker compose down
```

---

## 2. VPS Deployment with Coolify (Docker Compose App)

### Step 1 — Create the Resource in Coolify

1. Open your Coolify dashboard and select your **Project → Environment**.
2. Click **+ New Resource → Public Repository** (or **Private Repository (GitHub App / Deploy Key)**).
3. Choose your Git repository and branch.
4. Set **Build Pack** to **Docker Compose**.
5. Set **Docker Compose Location** to:
   ```text
   /docker-compose.coolify.yml
   ```

### Step 2 — Configure Domain & Port Routing

1. In the Coolify service settings for **`web`**, assign your production domain (for example `https://lelong.ai.studio`).
2. Ensure Coolify routes traffic to container port **`3000`** (matching `expose: ["3000"]` in `docker-compose.coolify.yml`).
3. Keep SSL/HTTPS (Let's Encrypt) enabled in Coolify's proxy settings.

### Step 3 — Configure Environment Variables in Coolify

In Coolify's **Environment Variables** tab, configure your production values:

| Variable | Recommended Value | Available at Buildtime? | Notes |
| :--- | :--- | :--- | :--- |
| `CANONICAL_SITE_URL` | `https://yourdomain.com` | **Yes** | Used at build time for `sitemap.xml` / `robots.txt` and at runtime for canonical/OG metadata. |
| `APP_URL` | `https://yourdomain.com` | No | Runtime base URL. |
| `ENABLE_CMS` | `false` | No | Locks down `/cms` and `/api/cms/snapshot` (`404`) in public production. |
| `GMAIL_SMTP_USER` | `you@gmail.com` | No | Required only if the contact form is active. |
| `GMAIL_SMTP_APP_PASSWORD` | `xxxx xxxx xxxx xxxx` | No | 16-character Google App Password (mark as sensitive in Coolify). |
| `CONTACT_RECIPIENT_EMAIL` | `you@domain.com` | No | Optional override (defaults to `GMAIL_SMTP_USER`). |
| `GMAIL_SMTP_PORT` | `465` | No | `465` (SSL/TLS) or `587` (STARTTLS). |
| `GEMINI_API_KEY` | `...` | No | Optional server-side Gemini key. |
| `COOKIELESS_ANALYTICS_SRC` | `https://...` | No | Optional CNIL-exempt analytics script URL. |
| `COOKIELESS_ANALYTICS_SITE_ID` | `...` | No | Optional analytics site ID. |

> **Security Note:** Never prefix `GEMINI_API_KEY`, `GMAIL_SMTP_USER`, or `GMAIL_SMTP_APP_PASSWORD` with `NEXT_PUBLIC_`.

### Step 4 — Deploy & Verify

1. Click **Deploy** in Coolify. Coolify builds the `Dockerfile`, starts the `web` service, and waits for `/api/health` to become healthy before switching proxy traffic.
2. Run post-deploy checks against your production domain (`https://yourdomain.com`):
   - `curl -fsS https://yourdomain.com/api/health` → returns `{ "ok": true, "status": "healthy", ... }`
   - `curl -I https://yourdomain.com/` and `/fr` → HTTP `200`
   - `curl -I https://yourdomain.com/cms` → HTTP `404` (when `ENABLE_CMS=false`)
   - `curl -fsS https://yourdomain.com/api/contact` → `{ "configured": true }` (when Gmail SMTP is configured)
