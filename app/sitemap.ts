import type { MetadataRoute } from 'next';
import { getProductsAsync } from '@/lib/store';
import { SITE_INDEXABLE, SITE_URL } from '@/lib/seo';
import { productUrl } from '@/lib/types';

// Regenerate hourly so products added in the admin appear without a redeploy.
export const revalidate = 3600;

// Indexable static pages only. Checkout, wishlist and order tracking are
// utility pages (noindex) and stay out of the sitemap.
const STATIC_ROUTES: { path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'daily' },
  { path: '/shop', priority: 0.9, changeFrequency: 'daily' },
  { path: '/sale', priority: 0.9, changeFrequency: 'daily' },
  { path: '/new-arrivals', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/faq', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/shipping', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/returns', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/size-guide', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/terms', priority: 0.5, changeFrequency: 'monthly' },
];

const CATEGORIES = ['women', 'men', 'kids', 'shoes'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Owner order 2026-12-13: no indexing until he says so. While
  // SITE_INDEXABLE is false the sitemap advertises no URLs; flipping the
  // flag in lib/seo.ts repopulates it.
  if (!SITE_INDEXABLE) return [];

  const routes: MetadataRoute.Sitemap = [
    ...STATIC_ROUTES.map((r) => ({
      url: `${SITE_URL}${r.path === '/' ? '' : r.path}`,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...CATEGORIES.map((slug) => ({
      url: `${SITE_URL}/category/${slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];

  // Live products from Turso — the same source the shop pages render.
  // If the DB read fails (build time, outage), return the static routes
  // rather than 500: a partial sitemap beats a broken one.
  try {
    const products = await getProductsAsync();
    for (const p of products) {
      routes.push({
        url: `${SITE_URL}${productUrl(p)}`,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  } catch {
    // Static + category routes only this time; next revalidation retries.
  }

  return routes;
}
