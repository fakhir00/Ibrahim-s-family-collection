/**
 * SEO helpers for Ibrahim's Family Collection.
 *
 * SITE_URL is the live production URL. The helpers return plain JSON-LD
 * objects — pages stringify them into a <script type="application/ld+json">
 * tag (see the JsonLd component below). Only real store facts are used here:
 * no invented reviews, testimonials, awards or customer counts.
 */

import type { Metadata } from 'next';
import { productUrl } from './types';

// The ONLY canonical domain. The old vercel.app domain was removed by the
// owner (Dec 2026) — pointing canonicals/OG/sitemap there told Google the
// real site lived somewhere else. ibrahimstore.store (no "s") is not us.
export const SITE_URL = 'https://ibrahims.store';

/**
 * SITEWIDE INDEXING SWITCH — owner order 2026-12-13 set the site noindex
 * ("None of the pages or the main site should be indexed until I say so");
 * owner order 2026-12-20 reversed it: "Now set the whole site, whole
 * store, as index."
 *
 * true (current): pages emit robots index/follow, robots.txt allows
 * crawling (disallowing only /admin and /api/) and advertises the
 * sitemap, sitemap.xml lists static + category + live product URLs, and
 * next.config.js adds no X-Robots-Tag header. Utility pages
 * (checkout/wishlist/track) stay noindex via forceNoindex.
 *
 * To go noindex again, flip this ONE flag to false and redeploy — every
 * page emits robots noindex/nofollow, robots.txt disallows all crawlers
 * with no sitemap line, sitemap.xml is empty, and next.config.js adds an
 * X-Robots-Tag: noindex, nofollow header to every response.
 * (next.config.js reads this flag from this file, so there is no second
 * switch to keep in sync.)
 */
export const SITE_INDEXABLE = true;

/**
 * Robots metadata honouring SITE_INDEXABLE. `forceNoindex` is for utility
 * pages (checkout/wishlist/track) that stay noindex even when the site is
 * indexable.
 */
export function robotsMetadata(forceNoindex = false): Metadata['robots'] {
  if (!SITE_INDEXABLE || forceNoindex) {
    return {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    };
  }
  return {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  };
}
export const SITE_NAME = "Ibrahim's Family Collection";
export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=1200&q=80&auto=format&fit=crop';

const STORE = {
  address: 'ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad, Pakistan',
  phone: '0321-0066789',
  email: 'info@ibrahimsfc.com',
  facebook: 'https://www.facebook.com/ibrahimsfc.official/',
} as const;

export function orgJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Family clothing and shoes store in Faisalabad since 2015 — Men, Women and Kids. Cash on Delivery across Pakistan.",
    logo: `${SITE_URL}/logo.png`,
    image: `${SITE_URL}/logo.png`,
    telephone: '+92-321-0066789',
    email: STORE.email,
    foundingDate: '2015',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'ABC Road, Near Ideal Bakery, Gulfishan Colony',
      addressLocality: 'Faisalabad',
      addressCountry: 'PK',
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '10:00',
      closes: '20:00',
    },
    sameAs: [STORE.facebook],
    paymentAccepted: 'Cash',
    currenciesAccepted: 'PKR',
    priceRange: 'PKR 799 - PKR 8,490',
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'en-PK',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/shop?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function productJsonLd(product: {
  id: string;
  slug?: string;
  name: string;
  price: number;
  compareAt?: number;
  category: string;
  image: string;
  description: string;
  stock: number;
}) {
  const url = `${SITE_URL}${productUrl(product)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    // Rich results require an absolute image URL; stored photos are relative.
    image: absoluteUrl(product.image),
    category: product.category,
    sku: product.id,
    brand: { '@type': 'Brand', name: SITE_NAME },
    url,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'PKR',
      price: product.price,
      availability:
        product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

/** Stringify a JSON-LD object for an inline script tag. `<` is escaped
 * as \u003c so stored text can never break out of the script tag
 * (e.g. a description or custom schema containing "</script>"). */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * Custom per-product schema markup (admin Products tab): parse the
 * stored JSON and re-stringify it safely. Returns null when empty or
 * unparseable — the page then falls back to the default productJsonLd.
 */
export function customSchemaString(schemaMarkup?: string): string | null {
  const text = (schemaMarkup ?? '').trim();
  if (!text) return null;
  try {
    return jsonLdString(JSON.parse(text));
  } catch {
    return null;
  }
}

/** Absolute URL for a site-relative path (product photos are stored relative). */
export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL;
  return path.startsWith('http') ? path : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/**
 * Per-page metadata with matching Open Graph + Twitter cards, so shared
 * links show the page's own title/description instead of the layout's.
 * `path` is the canonical path, e.g. '/faq'.
 */
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  const url = `${SITE_URL}${opts.path === '/' ? '' : opts.path}`;
  // Don't append the store name twice when an edited meta title has it.
  const socialTitle = opts.title.includes(SITE_NAME) ? opts.title : `${opts.title} — ${SITE_NAME}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    robots: robotsMetadata(opts.noindex),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_PK',
      url,
      title: socialTitle,
      description: opts.description,
      images: [{ url: `${SITE_URL}/logo.png`, alt: SITE_NAME }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: opts.description,
      images: [`${SITE_URL}/logo.png`],
    },
  };
}
