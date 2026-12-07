import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactEmailMessage,
  classifySmtpError,
  escapeHtml,
  getGmailSmtpConfig,
  isStandardGoogleAppPassword,
  normalizeAppPassword,
  sanitizeDisplayName,
  sanitizeHeaderValue,
} from './smtp';

test('normalizeAppPassword strips spaces and validates 16-char Google App Password format', () => {
  const normalized = normalizeAppPassword('abcd efgh ijkl mnop');
  assert.equal(normalized, 'abcdefghijklmnop');
  assert.equal(isStandardGoogleAppPassword(normalized), true);
  assert.equal(isStandardGoogleAppPassword('short'), false);
});

test('sanitizeHeaderValue and sanitizeDisplayName block CRLF header injection', () => {
  const injected = "Alice\r\nBcc: attacker@evil.com\nX-Test: 1";
  assert.equal(sanitizeHeaderValue(injected), 'Alice Bcc: attacker@evil.com X-Test: 1');
  assert.equal(sanitizeDisplayName('Alice "Admin" <evil@x.com>'), 'Alice Admin evil@x.com');
});

test('escapeHtml neutralizes HTML and script payloads in email templates', () => {
  const raw = `<script>alert("xss")</script> & 'quotes'`;
  assert.equal(
    escapeHtml(raw),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;quotes&#39;'
  );
});

test('getGmailSmtpConfig reports missing credentials when env vars are empty', () => {
  const unconfigured = getGmailSmtpConfig({});
  assert.equal(unconfigured.configured, false);
  if (!unconfigured.configured) {
    assert.deepEqual(unconfigured.missing, ['GMAIL_SMTP_USER', 'GMAIL_SMTP_APP_PASSWORD']);
  }

  const invalidEmail = getGmailSmtpConfig({
    GMAIL_SMTP_USER: 'not-an-email',
    GMAIL_SMTP_APP_PASSWORD: 'abcd efgh ijkl mnop',
  });
  assert.equal(invalidEmail.configured, false);
});

test('getGmailSmtpConfig resolves defaults and optional recipient/port overrides', () => {
  const defaults = getGmailSmtpConfig({
    GMAIL_SMTP_USER: 'owner@gmail.com',
    GMAIL_SMTP_APP_PASSWORD: 'abcd efgh ijkl mnop',
  });
  assert.equal(defaults.configured, true);
  if (defaults.configured) {
    assert.equal(defaults.host, 'smtp.gmail.com');
    assert.equal(defaults.port, 465);
    assert.equal(defaults.secure, true);
    assert.equal(defaults.appPassword, 'abcdefghijklmnop');
    assert.equal(defaults.recipientEmail, 'owner@gmail.com');
  }

  const custom = getGmailSmtpConfig({
    GMAIL_SMTP_USER: 'sender@gmail.com',
    GMAIL_SMTP_APP_PASSWORD: 'wxyz 1234 abcd 5678',
    CONTACT_RECIPIENT_EMAIL: 'inbox@company.com',
    GMAIL_SMTP_PORT: '587',
  });
  assert.equal(custom.configured, true);
  if (custom.configured) {
    assert.equal(custom.port, 587);
    assert.equal(custom.secure, false);
    assert.equal(custom.recipientEmail, 'inbox@company.com');
  }
});

test('buildContactEmailMessage formats safe text and escaped HTML payloads', () => {
  const config = getGmailSmtpConfig({
    GMAIL_SMTP_USER: 'owner@gmail.com',
    GMAIL_SMTP_APP_PASSWORD: 'abcdefghijklmnop',
  });
  assert.equal(config.configured, true);
  if (!config.configured) return;

  const payload = buildContactEmailMessage(
    {
      name: 'Ada <Lovelace>\r\n',
      email: 'ada@analytical.org',
      subject: 'RAG Architecture\nAudit',
      message: 'Hello <team>,\nLet us discuss an AI pipeline.',
    },
    config,
    '2026-12-07T12:00:00.000Z'
  );

  assert.equal(payload.from, '"Portfolio Contact Form" <owner@gmail.com>');
  assert.equal(payload.to, 'owner@gmail.com');
  assert.equal(payload.replyTo, '"Ada Lovelace" <ada@analytical.org>');
  assert.equal(payload.subject, '[Portfolio Contact] RAG Architecture Audit — Ada Lovelace');
  assert.ok(!payload.subject.includes('\n'));
  assert.ok(!payload.subject.includes('\r'));
  assert.ok(payload.html.includes('Hello &lt;team&gt;,<br />Let us discuss an AI pipeline.'));
  assert.ok(payload.text.includes('Name: Ada Lovelace'));
});

test('classifySmtpError maps auth and connection failures to safe user-facing messages', () => {
  assert.ok(
    classifySmtpError(new Error('535-5.7.8 Username and Password not accepted')).includes(
      'App Password'
    )
  );
  assert.ok(
    classifySmtpError(new Error('connect ETIMEDOUT 74.125.133.108:465')).includes(
      'smtp.gmail.com'
    )
  );
});
