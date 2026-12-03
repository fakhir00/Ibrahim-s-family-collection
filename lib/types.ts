export type Category = 'Women' | 'Men' | 'Kids' | 'Abaya';

export interface Product {
  id: string;
  name: string;
  price: number;
  compareAt?: number;
  category: Category;
  sizes: string[];
  colours: string[];
  stock: number;
  image: string;
  /** Per-colour photo, e.g. { 'Olive Green': '/api/product-image/bear-jacket-olive' }. The product page shows the photo for the selected colour, falling back to `image`. */
  images?: Record<string, string>;
  /** Per-colour photo set, e.g. { 'Olive Green': ['…/tryon', '…/flatlay', '…/inuse'] } — [Model Try On, Flatlay, In Use]. Shown as thumbnails under the main photo; picking a colour resets to the first shot. */
  gallery?: Record<string, string[]>;
  badge?: string;
  description: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  size: string;
  colour: string;
  image: string;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  customer: string;
  phone: string;
  address: string;
  city: string;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface Settings {
  storeName: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  facebook: string;
  instagram: string;
  youtube: string;
  tiktok: string;
}

export const DELIVERY_FEE = 250;
export const FREE_DELIVERY_THRESHOLD = 5000;

export function formatPKR(n: number): string {
  return 'PKR ' + n.toLocaleString('en-PK');
}

/**
 * Split a comma-separated string (or pass an array through) into clean
 * trimmed, non-empty items. "S, M, L, XL" stays ["S", "M", "L", "XL"].
 *
 * NOTE: never parse a comma list by re-splitting a controlled input's
 * value on every keystroke — typing the comma re-renders the field with
 * the separator stripped, so "S, M, L, XL" collapses to "SMLXL" (the
 * 2026-12-01 admin bug). Keep the raw text in the input and parse it
 * once, on submit, with this helper.
 */
export function parseCommaList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  if (typeof v === 'string') return v.split(',').map((s) => s.trim()).filter(Boolean);
  return [];
}

/**
 * Parse per-colour images from the admin form or an API body.
 * Accepts an object ({ 'Olive Green': '/api/product-image/…' }) or the
 * textarea format, one per line:  Colour=/url  (or Colour: /url).
 * Returns {} for anything else. Keys keep their exact colour spelling so
 * they match the product's `colours` list.
 */
export function parseColourImages(v: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      const key = String(k).trim();
      const url = String(val ?? '').trim();
      if (key && url) out[key] = url;
    }
    return out;
  }
  if (typeof v === 'string') {
    for (const line of v.split('\n')) {
      const m = line.match(/^\s*([^=:\n]+?)\s*[=:]\s*(\S+)\s*$/);
      if (m) out[m[1].trim()] = m[2].trim();
    }
  }
  return out;
}

/** Serialise per-colour images back to the admin textarea format. */
export function colourImagesToText(images?: Record<string, string>): string {
  if (!images) return '';
  return Object.entries(images)
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
}

/**
 * Parse a per-colour gallery from the admin form or an API body.
 * Accepts an object ({ 'Olive Green': ['url1', 'url2', 'url3'] }) or the
 * textarea format, one colour per line, shots separated by `|`:
 *   Olive Green=/url-tryon | /url-flatlay | /url-inuse
 * Returns {} for anything else.
 */
export function parseColourGallery(v: unknown): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      const key = String(k).trim();
      const shots = Array.isArray(val)
        ? val.map((x) => String(x).trim()).filter(Boolean)
        : typeof val === 'string'
          ? val.split('|').map((x) => x.trim()).filter(Boolean)
          : [];
      if (key && shots.length) out[key] = shots;
    }
    return out;
  }
  if (typeof v === 'string') {
    for (const line of v.split('\n')) {
      const m = line.match(/^\s*([^=:\n]+?)\s*[=:]\s*(.+?)\s*$/);
      if (!m) continue;
      const shots = m[2].split('|').map((x) => x.trim()).filter(Boolean);
      if (shots.length) out[m[1].trim()] = shots;
    }
  }
  return out;
}

/** Serialise a per-colour gallery back to the admin textarea format. */
export function colourGalleryToText(gallery?: Record<string, string[]>): string {
  if (!gallery) return '';
  return Object.entries(gallery)
    .map(([k, v]) => `${k}=${v.join(' | ')}`)
    .join('\n');
}
