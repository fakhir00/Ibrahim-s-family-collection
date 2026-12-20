import type { Product, Settings } from './types';

/**
 * SEED CATALOG — only the one real starter product (p01, Men's Fleece
 * Cargo Trousers, supplied by the owner). The old sample/dummy listings
 * (p02–p24) were removed on the owner's order 2026-12-20 — from the live
 * database AND from this seed, so they can never re-seed. This list is
 * only used when the products table is completely empty (fresh DB) or
 * no database is connected.
 */
export const STARTER_PRODUCTS: Product[] = [
  {
    id: 'p01',
    name: "Men's Fleece Cargo Trousers",
    price: 2199,
    compareAt: 2799,
    category: 'Men',
    sizes: ['28', '30', '32', '34', '36'],
    colours: ['White', 'Gray', 'Green'],
    stock: 24,
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80&auto=format&fit=crop',
    badge: 'Winter Sale',
    description:
      'Warm fleece cargo trousers with roomy side pockets and a comfortable relaxed fit. Made for cold Faisalabad winters — soft inside, durable outside.',
  },
];

export const DEFAULT_SETTINGS: Settings = {
  storeName: "Ibrahim's Family Collection",
  phone: '0321-0066789',
  email: 'info@ibrahimsfc.com',
  address: 'ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad, Pakistan',
  hours: '10:00 AM to 8:00 PM Mon–Sat, closed Sundays',
  facebook: 'https://www.facebook.com/ibrahimsfc.official/',
  instagram: '',
  youtube: '',
  tiktok: '',
};
