export const CANONICAL_SITE_URL = 'https://lelong.ai.studio';

export function getSiteOrigin(
  env: Record<string, string | undefined> = process.env
): string {
  const configured = env.CANONICAL_SITE_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  return CANONICAL_SITE_URL;
}

export function buildCanonicalUrl(
  path: string,
  env: Record<string, string | undefined> = process.env
): string {
  const origin = getSiteOrigin(env);
  if (!path || path === '/') {
    return origin;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${origin}${normalized.replace(/\/+$/, '')}`;
}

export interface CookielessAnalyticsConfig {
  enabled: boolean;
  scriptSrc?: string;
  websiteId?: string;
}

/**
 * Supports strictly CNIL-exempt, cookieless, IP-anonymized analytics (e.g. self-hosted Umami)
 * configured exclusively via server environment variables. Disabled by default.
 */
export function getCookielessAnalyticsConfig(
  env: Record<string, string | undefined> = process.env
): CookielessAnalyticsConfig {
  const scriptSrc = env.COOKIELESS_ANALYTICS_SRC?.trim();
  const websiteId = env.COOKIELESS_ANALYTICS_SITE_ID?.trim();

  if (
    scriptSrc &&
    websiteId &&
    /^https:\/\//i.test(scriptSrc) &&
    /^[a-zA-Z0-9_-]+$/.test(websiteId)
  ) {
    return {
      enabled: true,
      scriptSrc,
      websiteId,
    };
  }

  return { enabled: false };
}
