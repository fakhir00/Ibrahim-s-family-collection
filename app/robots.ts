import type { MetadataRoute } from 'next';
import { SITE_INDEXABLE, SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  // Owner order 2026-12-13: no indexing until he says so. While
  // SITE_INDEXABLE is false, disallow every crawler from everything and
  // advertise no sitemap. Flip the flag in lib/seo.ts to restore.
  if (!SITE_INDEXABLE) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    };
  }
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Admin panel and API routes are never for crawlers. Utility pages
      // (checkout/wishlist/track) carry a noindex meta instead, so Google
      // can still read and honour it.
      disallow: ['/admin', '/api/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
