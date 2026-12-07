import nodemailer from 'nodemailer';
import type { ContactInput } from './portfolio';
import {
  buildContactEmailMessage,
  classifySmtpError,
  getGmailSmtpConfig,
  type GmailSmtpConfigured,
} from './smtp';

export interface SendContactEmailResult {
  ok: true;
  messageId: string;
  receivedAt: string;
}

export interface SendContactEmailError {
  ok: false;
  code: 'SMTP_NOT_CONFIGURED' | 'SMTP_DELIVERY_FAILED';
  message: string;
  missing?: ('GMAIL_SMTP_USER' | 'GMAIL_SMTP_APP_PASSWORD')[];
}

export type ContactEmailResponse = SendContactEmailResult | SendContactEmailError;

function createGmailTransporter(config: GmailSmtpConfigured) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.appPassword,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export async function sendContactEmail(
  input: ContactInput,
  env: Record<string, string | undefined> = process.env
): Promise<ContactEmailResponse> {
  const config = getGmailSmtpConfig(env);

  if (!config.configured) {
    return {
      ok: false,
      code: 'SMTP_NOT_CONFIGURED',
      message:
        'Gmail SMTP is not configured yet. Add GMAIL_SMTP_USER and GMAIL_SMTP_APP_PASSWORD in your environment secrets to send form submissions.',
      missing: config.missing,
    };
  }

  const receivedAt = new Date().toISOString();
  const payload = buildContactEmailMessage(input, config, receivedAt);
  const transporter = createGmailTransporter(config);

  try {
    const info = await transporter.sendMail({
      from: payload.from,
      to: payload.to,
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    });

    return {
      ok: true,
      messageId: info.messageId,
      receivedAt,
    };
  } catch (err) {
    return {
      ok: false,
      code: 'SMTP_DELIVERY_FAILED',
      message: classifySmtpError(err),
    };
  }
}
