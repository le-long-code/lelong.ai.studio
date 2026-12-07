import Script from 'next/script';
import { getCookielessAnalyticsConfig } from '@/lib/site';

/**
 * Renders strictly CNIL-exempt, cookieless, IP-anonymized analytics
 * only when explicitly configured via server environment variables.
 */
export default function CookielessAnalytics() {
  const config = getCookielessAnalyticsConfig(process.env);
  if (!config.enabled || !config.scriptSrc || !config.websiteId) {
    return null;
  }

  return (
    <Script
      src={config.scriptSrc}
      data-website-id={config.websiteId}
      data-do-not-track="true"
      strategy="afterInteractive"
    />
  );
}
