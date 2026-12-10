import type { MetadataRoute } from 'next';
import { buildCanonicalUrl, getSiteOrigin } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/docs/', '/cms'],
      },
    ],
    sitemap: buildCanonicalUrl('/sitemap.xml'),
    host: getSiteOrigin(),
  };
}
