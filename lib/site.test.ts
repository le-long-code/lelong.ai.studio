import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_SITE_URL,
  buildCanonicalUrl,
  getCookielessAnalyticsConfig,
  getSiteOrigin,
} from './site';
import { SlidingWindowRateLimiter, extractClientIdentifier } from './rate-limit';
import { getLegalNotice, getPrivacyPolicy } from './legal';

test('site origin defaults strictly to https://lelong.ai.studio', () => {
  assert.equal(CANONICAL_SITE_URL, 'https://lelong.ai.studio');
  assert.equal(getSiteOrigin({}), 'https://lelong.ai.studio');
  assert.equal(buildCanonicalUrl('/'), 'https://lelong.ai.studio');
  assert.equal(buildCanonicalUrl('/fr'), 'https://lelong.ai.studio/fr');
  assert.equal(
    buildCanonicalUrl('/mentions-legales/'),
    'https://lelong.ai.studio/mentions-legales'
  );
});

test('cookieless analytics stays disabled unless valid https script and site id are set', () => {
  assert.equal(getCookielessAnalyticsConfig({}).enabled, false);
  assert.equal(
    getCookielessAnalyticsConfig({
      COOKIELESS_ANALYTICS_SRC: 'http://insecure.example/script.js',
      COOKIELESS_ANALYTICS_SITE_ID: 'abc-123',
    }).enabled,
    false
  );
  assert.deepEqual(
    getCookielessAnalyticsConfig({
      COOKIELESS_ANALYTICS_SRC: 'https://analytics.lelong.ai.studio/script.js',
      COOKIELESS_ANALYTICS_SITE_ID: 'lelong-site-1',
    }),
    {
      enabled: true,
      scriptSrc: 'https://analytics.lelong.ai.studio/script.js',
      websiteId: 'lelong-site-1',
    }
  );
});

test('SlidingWindowRateLimiter enforces per-client thresholds and recovers after window', () => {
  const limiter = new SlidingWindowRateLimiter({ windowMs: 60_000, maxRequests: 2 });
  assert.equal(limiter.check('1.2.3.4', 1_000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 2_000).allowed, true);
  const blocked = limiter.check('1.2.3.4', 3_000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);

  // Different IP remains unaffected
  assert.equal(limiter.check('5.6.7.8', 3_000).allowed, true);

  // Window expires
  assert.equal(limiter.check('1.2.3.4', 65_000).allowed, true);
});

test('extractClientIdentifier parses forwarded headers safely', () => {
  const headers = new Headers({ 'x-forwarded-for': '203.0.113.10, 10.0.0.1' });
  assert.equal(extractClientIdentifier(headers), '203.0.113.10');
  assert.equal(extractClientIdentifier(new Headers()), 'anonymous-client');
});

test('EN and FR legal documents contain mandatory LCEN, GDPR, and CNIL sections', () => {
  for (const locale of ['en', 'fr'] as const) {
    const legalNotice = getLegalNotice(locale);
    const privacy = getPrivacyPolicy(locale);

    assert.ok(legalNotice.sections.length >= 4);
    assert.ok(privacy.sections.length >= 5);
    assert.ok(legalNotice.sections.some((s) => s.id === 'publisher'));
    assert.ok(legalNotice.sections.some((s) => s.id === 'hosting'));
    assert.ok(privacy.sections.some((s) => s.id === 'cookies-analytics'));
    assert.ok(privacy.sections.some((s) => s.id === 'your-rights'));
  }
});
