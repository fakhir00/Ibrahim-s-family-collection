/**
 * SEO helpers for Ibrahim's Family Collection.
 *
 * SITE_URL is the live production URL. The helpers return plain JSON-LD
 * objects — pages stringify them into a <script type="application/ld+json">
 * tag (see the JsonLd component below). Only real store facts are used here:
 * no invented reviews, testimonials, awards or customer counts.
 */

import { productUrl } from './types';

export const SITE_URL = 'https://ibrahim-s-family-collection.vercel.app';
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
      "Family clothing store in Faisalabad since 2015 — Men, Women, Kids and Abaya. Cash on Delivery across Pakistan.",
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
    image: product.image,
    category: product.category,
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

/** Stringify a JSON-LD object for an inline script tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data);
}
