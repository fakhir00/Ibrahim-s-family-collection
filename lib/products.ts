import type { Product, Settings } from './types';

/**
 * SEED CATALOG — only the one real starter product (p01, Men's Fleece
 * Cargo Trousers, supplied by the owner). The old sample/dummy listings
 * (p02–p24) were removed on the owner's order 2026-12-20 — from the live
 * database AND from this seed, so they can never re-seed. This list is
 * only used when the products table is completely empty (fresh DB) or
 * no database is connected.
 */
export const STARTER_PRODUCTS: Product[] = [];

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
