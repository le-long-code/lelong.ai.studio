# Gmail SMTP & App Password Setup Guide

This application sends contact form submissions from `/api/contact` directly via Gmail's SMTP server (`smtp.gmail.com`) using `nodemailer` on the server side.

---

## Prerequisites

1. A **Gmail (`@gmail.com`)** or **Google Workspace** account.
2. **2-Step Verification (2FA)** enabled on that Google Account (required by Google before App Passwords can be generated).
3. If using Google Workspace, ensure your Workspace administrator allows 2-Step Verification and App Passwords in **Admin Console → Security → Authentication**.

---

## Step 1: Enable 2-Step Verification

Google does not display the App Passwords generator unless 2-Step Verification is active.

1. Open [myaccount.google.com](https://myaccount.google.com/) and select **Security** from the left navigation.
2. Under **How you sign in to Google**, click **2-Step Verification**.
3. Click **Get started** and complete enrollment (Authenticator app, Google Prompt, or SMS).
4. Confirm **2-Step Verification** is **On**.

---

## Step 2: Generate a 16-Character App Password

1. In your Google Account, go to **Security → 2-Step Verification** (or open [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) directly while signed in).
2. Scroll to the bottom and click **App passwords** (if you don't see it, search `"App passwords"` in the Google Account top search bar).
3. Enter a descriptive name (for example: `Portfolio Contact Form`) and click **Create**.
4. Copy the generated **16-character password** (shown in four 4-letter groups such as `abcd efgh ijkl mnop`) and click **Done**.
   > Google displays the App Password only once. If you misplace it, revoke the entry and generate a new one.

---

## Step 3: Configure Environment Variables

Add the following server-side variables to your environment secrets (or `.env.local` for local development):

```env
GMAIL_SMTP_USER="your.email@gmail.com"
GMAIL_SMTP_APP_PASSWORD="abcd efgh ijkl mnop"
CONTACT_RECIPIENT_EMAIL="your.email@gmail.com"
```

### Variable Reference

| Variable | Required | Description |
| :--- | :--- | :--- |
| `GMAIL_SMTP_USER` | Yes | Full Gmail or Google Workspace email address authenticating with `smtp.gmail.com`. |
| `GMAIL_SMTP_APP_PASSWORD` | Yes | 16-character Google App Password. Spaces are stripped automatically by the server. |
| `CONTACT_RECIPIENT_EMAIL` | No | Destination email address for form submissions. Defaults to `GMAIL_SMTP_USER` when omitted. |
| `GMAIL_SMTP_PORT` | No | Defaults to `465` (`SSL/TLS`). Set to `587` to use `STARTTLS` if outbound port `465` is blocked. |

> **Security Rule:** Never prefix these variables with `NEXT_PUBLIC_` and never commit `.env.local` to Git.

---

## Step 4: SMTP Technical Configuration

- **Host:** `smtp.gmail.com`
- **Default Port:** `465` (`secure: true`, SSL/TLS)
- **Fallback Port:** `587` (`secure: false`, STARTTLS when `GMAIL_SMTP_PORT=587`)
- **From / Reply-To:** Emails are sent `From` your authenticated `GMAIL_SMTP_USER` (to pass Gmail SPF/DKIM alignment) with `Reply-To` set to the visitor's name and email so clicking Reply responds directly to them.
- **Input Sanitization:** Visitor inputs are validated, sanitized against CR/LF SMTP header injection, and HTML-escaped before rendering the HTML email body.

---

## Step 5: Troubleshooting

- **`535-5.7.8 Username and Password not accepted`**
  - Cause: Regular Google password was used instead of an App Password, or `GMAIL_SMTP_USER` does not match the account that generated the password.
  - Fix: Generate a new 16-character App Password and restart the app server after updating secrets.
- **App passwords option is missing**
  - Cause: 2-Step Verification is off, the account is enrolled in Google's Advanced Protection Program, or a Workspace admin disabled App Passwords.
  - Fix: Enable 2-Step Verification first, or check Workspace Admin Console security policies.
- **Timeout (`ETIMEDOUT`) or `ECONNREFUSED` on port 465**
  - Cause: Network or firewall restricts outbound port `465`.
  - Fix: Set `GMAIL_SMTP_PORT="587"` to use STARTTLS.
