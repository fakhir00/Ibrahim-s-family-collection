import type { MetadataRoute } from 'next';
import { STARTER_PRODUCTS } from '@/lib/products';
import { SITE_URL } from '@/lib/seo';
import { productUrl } from '@/lib/types';

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'daily' },
  { path: '/shop', priority: 0.9, changeFrequency: 'daily' },
  { path: '/sale', priority: 0.9, changeFrequency: 'daily' },
  { path: '/new-arrivals', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/track', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/checkout', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/wishlist', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/faq', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/terms', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/shipping', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/returns', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/size-guide', priority: 0.7, changeFrequency: 'monthly' },
];

const CATEGORIES = ['women', 'men', 'kids', 'abaya', 'shoes'];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...STATIC_ROUTES.map((r) => ({
      url: `${SITE_URL}${r.path === '/' ? '' : r.path}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...CATEGORIES.map((slug) => ({
      url: `${SITE_URL}/category/${slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...STARTER_PRODUCTS.map((p) => ({
      url: `${SITE_URL}${productUrl(p)}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ];
}
