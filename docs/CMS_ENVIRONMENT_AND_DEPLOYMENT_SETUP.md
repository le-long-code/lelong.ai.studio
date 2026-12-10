# Markdown CMS, Environment Variables & Cloud Run Deployment Setup

This guide documents all environment configuration, `ENABLE_CMS` access control, Google AI Studio preview vs. published Cloud Run behavior, and verification checks for this Next.js 15+ portfolio and Markdown CMS.

---

## 1. Environment Variable Reference

All custom application secrets and feature toggles are **strictly server-side** (`process.env`). Never prefix any private credential or server toggle with `NEXT_PUBLIC_`.

| Variable | Default / Required | Where Used | Purpose |
| :--- | :--- | :--- | :--- |
| `ENABLE_CMS` | Optional (defaults to `"true"` when unset) | `lib/cms-schema.ts`, `/cms`, `/api/cms/snapshot` | Controls availability of the browser CMS editor (`/cms`) and read-only baseline API (`GET /api/cms/snapshot`). Set to `"false"` (`"0"`, `"off"`, `"no"`) to disable CMS routes (`404`) in public production. |
| `GEMINI_API_KEY` | Injected by AI Studio | Server API routes (when Gemini features are active) | Server-only Gemini SDK key managed via AI Studio **Secrets** or Cloud Run Secret Manager. |
| `APP_URL` | Injected by AI Studio / Cloud Run | Runtime self-reference | Base runtime URL assigned by AI Studio or Cloud Run. |
| `CANONICAL_SITE_URL` | `"https://lelong.ai.studio"` | `lib/site.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/layout.tsx` | Production canonical origin used for `<link rel="canonical">`, `hreflang` alternates, OpenGraph metadata, and XML sitemap entries. |
| `GMAIL_SMTP_USER` | Optional (needed for `/api/contact`) | `lib/smtp.ts`, `lib/mailer.ts` | Full Gmail or Google Workspace email address authenticating with `smtp.gmail.com`. |
| `GMAIL_SMTP_APP_PASSWORD` | Optional (needed for `/api/contact`) | `lib/smtp.ts`, `lib/mailer.ts` | 16-character Google App Password (requires 2-Step Verification; spaces are normalized automatically). |
| `CONTACT_RECIPIENT_EMAIL` | Defaults to `GMAIL_SMTP_USER` | `lib/smtp.ts` | Optional inbox address that receives contact form inquiries. |
| `GMAIL_SMTP_PORT` | `"465"` | `lib/smtp.ts` | SMTP port (`465` for SSL/TLS, `587` for STARTTLS). |
| `COOKIELESS_ANALYTICS_SRC` | Blank (disabled) | `components/CookielessAnalytics.tsx` | Optional HTTPS script URL for CNIL-exempt, cookieless analytics. |
| `COOKIELESS_ANALYTICS_SITE_ID` | Blank (disabled) | `components/CookielessAnalytics.tsx` | Optional site identifier paired with `COOKIELESS_ANALYTICS_SRC`. |

See `/.env.example` for the canonical template.

---

## 2. How `ENABLE_CMS` Works in Code

### Enforcement Points
1. **`lib/cms-schema.ts` (`isCmsEnabled`):**
   - Evaluates `process.env.ENABLE_CMS` (case-insensitive).
   - Returns `false` for `"false"`, `"0"`, `"off"`, or `"no"`.
   - Returns `true` when set to `"true"` or **left unset**.
2. **`/app/cms/page.tsx` (`export const dynamic = 'force-dynamic'`):**
   - Calls `notFound()` on every server request if `isCmsEnabled()` is `false`, returning HTTP `404`.
   - Declares `robots: { index: false, follow: false }` so the workspace is never indexed even when enabled.
3. **`/app/api/cms/snapshot/route.ts` (`export const dynamic = 'force-dynamic'`):**
   - Exports **only `GET`** (read-only). Never writes to disk.
   - Returns HTTP `404` JSON (`{ ok: false, error: 'CMS workspace is disabled in this environment.' }`) with `Cache-Control: no-store` when `isCmsEnabled()` is `false`.
4. **Search Engine Hygiene (`app/robots.ts` & `app/sitemap.ts`):**
   - `/cms` is explicitly listed under `disallow: ['/api/', '/docs/', '/cms']` in `app/robots.ts`.
   - `/cms` is omitted from `app/sitemap.ts`.

### Why `force-dynamic` Matters
Because both `/cms` and `/api/cms/snapshot` opt out of static build caching (`export const dynamic = 'force-dynamic'`), toggling `ENABLE_CMS` in Cloud Run takes effect immediately on the next Cloud Run revision **without rebuilding the Next.js container**.

---

## 3. Environment Scoping: Preview vs. Shared Link vs. Published App

Understanding where variables live prevents accidentally exposing `/cms` in production or losing variables between deployments:

| Environment | URL Pattern | Source of Environment Variables | Recommended `ENABLE_CMS` Setting |
| :--- | :--- | :--- | :--- |
| **Local Development** | `http://localhost:3000` | `.env.local` (gitignored) | `"true"` or omitted |
| **AI Studio Dev Preview** | `https://ais-dev-*.run.app` | AI Studio **Secrets** UI (local `.env` files are not used by published Cloud Run builds) | **Leave unset** in AI Studio Secrets (defaults to `"true"`) |
| **AI Studio Shared Link** | `https://ais-pre-*.run.app` | AI Studio managed preview runtime / Secrets UI | Controlled by AI Studio preview config |
| **Published Public App** | Dedicated Cloud Run service / custom domain (`https://lelong.ai.studio`) | **Google Cloud Console → Cloud Run → Variables & Secrets** (+ Secret Manager) | Set **`ENABLE_CMS="false"`** directly on Cloud Run |

### Crucial Rule: Do Not Put `ENABLE_CMS="true"` in AI Studio Secrets
- Variables defined in the **AI Studio Secrets** UI are injected into AI Studio's deployment pipeline and **overwrite** any same-named variable on Cloud Run during republishes.
- By contrast, variables configured directly on the **Cloud Run** service (whose names are *not* defined in AI Studio Secrets) **persist across subsequent AI Studio republishes**.
- Therefore:
  - **Leave `ENABLE_CMS` unset in AI Studio Secrets** → Dev preview stays editable (`true` by default).
  - **Set `ENABLE_CMS="false"` directly on your Cloud Run service** → Public production returns `404` on `/cms` and stays disabled across future republishes.

---

## 4. Step-by-Step Setup Guides

### A. Local Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` (never commit `.env.local`):
   ```bash
   cp .env.example .env.local
   ```
3. Configure any needed local variables in `.env.local`:
   ```env
   CANONICAL_SITE_URL="http://localhost:3000"
   ENABLE_CMS="true"

   # Optional: test /api/contact locally
   # GMAIL_SMTP_USER="your.email@gmail.com"
   # GMAIL_SMTP_APP_PASSWORD="abcd efgh ijkl mnop"
   ```
4. Start development or run the full quality gate:
   ```bash
   npm run dev      # Opens on http://localhost:3000 and http://localhost:3000/cms
   npm run verify   # Runs node:test suite, tsc --noEmit, eslint, and next build
   ```

---

### B. Publishing to Google Cloud Run from AI Studio

1. **Publish from AI Studio:** Use the **Publish** workflow in Google AI Studio targeting your Google Cloud project.
2. **Open Cloud Run in Google Cloud Console:**
   - Go to [console.cloud.google.com](https://console.cloud.google.com/).
   - Select the same **Google Cloud project** used during AI Studio publishing.
   - Open **Cloud Run** and click your published service.
3. **Configure Production Variables (`Variables & Secrets`):**
   - Click **Edit & deploy new revision** at the top of the service page.
   - Expand **Containers** and select the **Variables & Secrets** tab.
   - Under **Environment variables**, add:
     - `ENABLE_CMS` = `false`
     - `CANONICAL_SITE_URL` = `https://lelong.ai.studio`
     - `GMAIL_SMTP_USER` = `<your-gmail-or-workspace-address>` (if contact form is active)
     - `CONTACT_RECIPIENT_EMAIL` = `<optional-recipient-address>`
4. **Store Sensitive Credentials in Secret Manager (Recommended):**
   - In Google Cloud Console, open **Security → Secret Manager** and create a secret (for example `gmail-smtp-app-password`).
   - Grant the Cloud Run runtime service account (`<PROJECT_NUMBER>-compute@developer.gserviceaccount.com` or your custom service account) the **Secret Manager Secret Accessor** (`roles/secretmanager.secretAccessor`) IAM role.
   - Back in Cloud Run → **Variables & Secrets**, click **Reference a secret** → map that secret to **Expose as environment variable** `GMAIL_SMTP_APP_PASSWORD` (pinned to a specific version or `latest`).
5. **Deploy the Revision:**
   - Click **Deploy** and wait for traffic routing (`100%`) to switch to the new revision.

#### Equivalent `gcloud` CLI Command

If deploying or updating variables from the terminal:

```bash
gcloud run services update <SERVICE_NAME> \
  --region europe-west3 \
  --update-env-vars "ENABLE_CMS=false,CANONICAL_SITE_URL=https://lelong.ai.studio"
```

To bind a Secret Manager entry for Gmail SMTP:

```bash
gcloud run services update <SERVICE_NAME> \
  --region europe-west3 \
  --update-secrets "GMAIL_SMTP_APP_PASSWORD=gmail-smtp-app-password:latest"
```

---

## 5. Content Editing Workflow (Dev Preview → Public Production)

Because Cloud Run instances are ephemeral and stateless, drafts are never stored on the server:

1. Open `/cms` in your **AI Studio Dev Preview** (`https://ais-dev-...`) or local environment (`ENABLE_CMS` enabled).
2. Edit Markdown frontmatter, prose, or create new EN/FR document pairs. All drafts save immediately to your browser's **`IndexedDB`** (`lelong-cms-drafts`), surviving page reloads and container restarts.
3. Export your diff bundle (`cms-bundle.json` / `.zip` backup) and upload/commit the changes into `content/**/*.md` in Google AI Studio.
4. Republish the updated repository to **Cloud Run**. Your public production service continues running with `ENABLE_CMS="false"`, serving only committed `content/**/*.md` content.

---

## 6. Post-Deploy Verification Checklist

Run these checks against your published Cloud Run / production URL (`<PUBLIC_URL>`) after deploying or republishing:

1. **Public Portfolio & Bilingual Routes:**
   - `GET <PUBLIC_URL>/` returns `200`.
   - `GET <PUBLIC_URL>/fr` returns `200`.
   - `GET <PUBLIC_URL>/tutorials` and `GET <PUBLIC_URL>/tutoriels` return `200`.
2. **CMS Lockdown (`ENABLE_CMS="false"`):**
   - `GET <PUBLIC_URL>/cms` returns **`404`**.
   - `GET <PUBLIC_URL>/api/cms/snapshot` returns **`404`** JSON (`{ "ok": false, ... }`).
3. **SEO & Crawl Hygiene:**
   - `GET <PUBLIC_URL>/robots.txt` includes `Disallow: /cms`.
   - `GET <PUBLIC_URL>/sitemap.xml` does **not** include `/cms`.
4. **Contact Form (if SMTP configured):**
   - `GET <PUBLIC_URL>/api/contact` returns `{ "configured": true }`.
   - Submitting a test message delivers via Gmail SMTP with proper `Reply-To`.

---

## 7. Troubleshooting

| Symptom | Cause | Resolution |
| :--- | :--- | :--- |
| `/cms` is accessible on the public Cloud Run URL | `ENABLE_CMS` is unset on Cloud Run or `"true"` was saved in AI Studio Secrets | Remove `ENABLE_CMS` from AI Studio Secrets, set `ENABLE_CMS="false"` in Cloud Run **Variables & Secrets**, and deploy a new revision. |
| Variables disappeared after republishing from AI Studio | Variables existed only in `.env.local` or were overwritten by a matching key | Store public production overrides in Cloud Run **Variables & Secrets** (keys not managed in AI Studio Secrets) or re-apply with `gcloud run services update`. |
| Contact API returns `{ "configured": false }` in production | `GMAIL_SMTP_USER` or `GMAIL_SMTP_APP_PASSWORD` missing on Cloud Run, or Secret Accessor IAM permission missing | Add both variables in Cloud Run **Variables & Secrets** and verify `roles/secretmanager.secretAccessor` if using Secret Manager. |
| Client component build error (`node:fs` or secret leak test failure) | Private env var prefixed with `NEXT_PUBLIC_` or `node:fs` imported in a client module | Keep secrets strictly server-side (`process.env.*` in `app/api/*` or Server Components) and run `npm test` to verify repository invariants. |
