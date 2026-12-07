import type { ContactInput } from './portfolio';

export const GMAIL_SMTP_HOST = 'smtp.gmail.com';
export const GMAIL_SMTP_DEFAULT_PORT = 465;

export interface GmailSmtpConfigured {
  configured: true;
  host: string;
  port: 465 | 587;
  secure: boolean;
  user: string;
  appPassword: string;
  recipientEmail: string;
}

export interface GmailSmtpUnconfigured {
  configured: false;
  missing: ('GMAIL_SMTP_USER' | 'GMAIL_SMTP_APP_PASSWORD')[];
  reason: string;
}

export type GmailSmtpConfig = GmailSmtpConfigured | GmailSmtpUnconfigured;

export interface ContactEmailPayload {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeAppPassword(raw: string | undefined): string {
  if (!raw) return '';
  return raw.replace(/\s+/g, '').trim();
}

export function isStandardGoogleAppPassword(normalizedPassword: string): boolean {
  return /^[a-zA-Z0-9]{16}$/.test(normalizedPassword);
}

export function sanitizeHeaderValue(value: string): string {
  return value
    .replace(/[\r\n\0\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeDisplayName(value: string): string {
  return sanitizeHeaderValue(value).replace(/["<>\\]/g, '');
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getGmailSmtpConfig(
  env: Record<string, string | undefined>
): GmailSmtpConfig {
  const user = (env.GMAIL_SMTP_USER ?? '').trim();
  const appPassword = normalizeAppPassword(env.GMAIL_SMTP_APP_PASSWORD);
  const missing: ('GMAIL_SMTP_USER' | 'GMAIL_SMTP_APP_PASSWORD')[] = [];

  if (!user || !EMAIL_PATTERN.test(user)) {
    missing.push('GMAIL_SMTP_USER');
  }
  if (!appPassword) {
    missing.push('GMAIL_SMTP_APP_PASSWORD');
  }

  if (missing.length > 0) {
    return {
      configured: false,
      missing,
      reason:
        'Gmail SMTP credentials are not configured. Set GMAIL_SMTP_USER and GMAIL_SMTP_APP_PASSWORD.',
    };
  }

  const rawRecipient = (env.CONTACT_RECIPIENT_EMAIL ?? '').trim();
  const recipientEmail =
    rawRecipient && EMAIL_PATTERN.test(rawRecipient) ? rawRecipient : user;

  const rawPort = (env.GMAIL_SMTP_PORT ?? '').trim();
  const port: 465 | 587 = rawPort === '587' ? 587 : 465;

  return {
    configured: true,
    host: GMAIL_SMTP_HOST,
    port,
    secure: port === 465,
    user,
    appPassword,
    recipientEmail,
  };
}

export function buildContactEmailMessage(
  input: ContactInput,
  config: GmailSmtpConfigured,
  receivedAt = new Date().toISOString()
): ContactEmailPayload {
  const safeName = sanitizeDisplayName(input.name) || 'Website Visitor';
  const safeEmail = sanitizeHeaderValue(input.email);
  const rawSubject = sanitizeHeaderValue(input.subject ?? '');
  const topic = rawSubject || 'General Inquiry';
  const safeMessage = input.message.trim();

  const subject = `[Portfolio Contact] ${topic} — ${safeName}`;
  const from = `"Portfolio Contact Form" <${config.user}>`;
  const replyTo = `"${safeName}" <${safeEmail}>`;

  const text = [
    'New inquiry submitted via your portfolio contact form',
    '----------------------------------------------------',
    `Name: ${safeName}`,
    `Email: ${safeEmail}`,
    `Topic: ${topic}`,
    `Submitted: ${receivedAt}`,
    '',
    'Message:',
    safeMessage,
  ].join('\n');

  const escapedHtmlMessage = escapeHtml(safeMessage).replace(/\r?\n/g, '<br />');

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:10px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;border-bottom:1px solid #e4e4e7;background-color:#fafafa;">
          <p style="margin:0;font-size:12px;font-weight:600;color:#2563eb;">Portfolio Contact Inquiry</p>
          <h1 style="margin:6px 0 0;font-size:18px;font-weight:700;color:#09090b;">${escapeHtml(topic)}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:20px;font-size:14px;">
            <tr>
              <td style="padding:4px 0;color:#71717a;width:96px;">Name</td>
              <td style="padding:4px 0;font-weight:600;color:#18181b;">${escapeHtml(safeName)}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;color:#71717a;">Reply-To</td>
              <td style="padding:4px 0;color:#18181b;"><a href="mailto:${escapeHtml(safeEmail)}" style="color:#2563eb;text-decoration:none;">${escapeHtml(safeEmail)}</a></td>
            </tr>
            <tr>
              <td style="padding:4px 0;color:#71717a;">Submitted</td>
              <td style="padding:4px 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#52525b;">${escapeHtml(receivedAt)}</td>
            </tr>
          </table>
          <div style="padding:16px;background-color:#fafafa;border:1px solid #e4e4e7;border-radius:8px;font-size:14px;line-height:1.6;color:#27272a;">
            ${escapedHtmlMessage}
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;border-top:1px solid #e4e4e7;font-size:12px;color:#71717a;">
          Sent via Gmail SMTP from your portfolio contact form. Reply directly to respond to ${escapeHtml(safeName)}.
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    from,
    to: config.recipientEmail,
    replyTo,
    subject,
    text,
    html,
  };
}

export function classifySmtpError(err: unknown): string {
  const message =
    err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const lower = message.toLowerCase();

  if (
    lower.includes('invalid login') ||
    lower.includes('535') ||
    lower.includes('username and password not accepted') ||
    lower.includes('badcredentials')
  ) {
    return 'Gmail SMTP authentication failed. Verify GMAIL_SMTP_USER and your 16-character App Password.';
  }

  if (
    lower.includes('etimedout') ||
    lower.includes('econnrefused') ||
    lower.includes('enotfound')
  ) {
    return 'Unable to reach smtp.gmail.com right now. Please try again in a moment.';
  }

  return 'Email delivery failed via Gmail SMTP. Please verify your SMTP configuration or try again later.';
}
